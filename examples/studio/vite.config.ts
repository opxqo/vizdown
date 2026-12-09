import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { getVizdownEditorialPrompt } from "@vizdown/skills";

const studioDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(studioDir, "../..");

interface IncomingMessage {
  role?: unknown;
  content?: unknown;
}

interface ChatRequestBody {
  messages?: unknown;
}

function readJsonBody(req: NodeJS.ReadableStream): Promise<ChatRequestBody> {
  return new Promise((resolveBody, rejectBody) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer | string) => {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolveBody(text ? (JSON.parse(text) as ChatRequestBody) : {});
      } catch (err) {
        rejectBody(err);
      }
    });
    req.on("error", rejectBody);
  });
}

function normalizeMessages(raw: unknown): Array<{ role: "user" | "assistant"; content: string }> {
  if (!Array.isArray(raw)) return [];
  const out: Array<{ role: "user" | "assistant"; content: string }> = [];
  for (const item of raw as IncomingMessage[]) {
    if (!item || typeof item !== "object") continue;
    const { role, content } = item;
    if (role !== "user" && role !== "assistant") continue;
    const text =
      typeof content === "string"
        ? content
        : Array.isArray(content)
          ? content
              .map((part) => (part && typeof part === "object" && typeof (part as { text?: unknown }).text === "string" ? (part as { text: string }).text : ""))
              .join("")
          : "";
    if (text) out.push({ role, content: text });
  }
  return out.slice(-60);
}

/**
 * Relays OpenAI-compatible Chat Completions (DeepSeek / OpenRouter / Ollama)
 * as OpenAI Responses SSE events so `@openuidev/react-ui`'s `openAIResponsesAdapter()`
 * consumes the stream natively without altering the original AgentInterface UI.
 */
function vizdownChatApiPlugin(): Plugin {
  const systemPrompt = getVizdownEditorialPrompt();

  const getServerEnv = () => {
    const rootEnv = loadEnv("development", repoRoot, "");
    const localEnv = loadEnv("development", studioDir, "");
    const merged = { ...rootEnv, ...localEnv, ...process.env };
    const apiKey = merged.DEEPSEEK_API_KEY || merged.LLM_API_KEY || "";
    const baseUrl = (merged.LLM_BASE_URL || merged.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1").replace(/\/+$/, "");
    const model = merged.LLM_MODEL || merged.DEEPSEEK_MODEL || "deepseek-chat";
    return { apiKey, baseUrl, model };
  };

  return {
    name: "vizdown-chat-api",
    configureServer(server) {
      server.middlewares.use("/api/config", (_req, res) => {
        const cfg = getServerEnv();
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(
          JSON.stringify({
            hasServerKey: Boolean(cfg.apiKey),
            defaultBaseUrl: cfg.baseUrl,
            defaultModel: cfg.model,
          }),
        );
      });

      server.middlewares.use("/api/chat", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: { message: "Method not allowed" } }));
          return;
        }

        const cfg = getServerEnv();
        if (!cfg.apiKey) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: { message: "DEEPSEEK_API_KEY is not set in .env.local" } }));
          return;
        }

        let body: ChatRequestBody;
        try {
          body = await readJsonBody(req);
        } catch {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: { message: "Invalid JSON body" } }));
          return;
        }

        const history = normalizeMessages(body.messages);
        if (history.length === 0) {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: { message: "messages must be a non-empty array" } }));
          return;
        }

        const abortController = new AbortController();
        req.on("close", () => abortController.abort());

        try {
          const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${cfg.apiKey}`,
            },
            body: JSON.stringify({
              model: cfg.model,
              messages: [{ role: "system", content: systemPrompt }, ...history],
              stream: true,
            }),
            signal: abortController.signal,
          });

          if (!upstream.ok || !upstream.body) {
            const errText = await upstream.text().catch(() => upstream.statusText);
            res.statusCode = upstream.status || 502;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: { message: errText || `Upstream HTTP ${upstream.status}` } }));
            return;
          }

          res.statusCode = 200;
          res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
          res.setHeader("Cache-Control", "no-cache, no-transform");
          res.setHeader("Connection", "keep-alive");

          const sendEvent = (evt: unknown) => {
            res.write(`data: ${JSON.stringify(evt)}\n\n`);
          };

          const msgId = `msg_${Date.now()}`;
          sendEvent({
            type: "response.output_item.added",
            item: { id: msgId, type: "message", role: "assistant", content: [], status: "in_progress" },
            output_index: 0,
          });

          const reader = upstream.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let fullText = "";

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            let newlineIndex: number;
            while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
              const line = buffer.slice(0, newlineIndex).trim();
              buffer = buffer.slice(newlineIndex + 1);
              if (!line || !line.startsWith("data:")) continue;
              const payload = line.slice(5).trim();
              if (payload === "[DONE]") continue;
              try {
                const json = JSON.parse(payload) as {
                  choices?: Array<{ delta?: { content?: string | null } }>;
                };
                const delta = json.choices?.[0]?.delta?.content;
                if (delta) {
                  fullText += delta;
                  sendEvent({
                    type: "response.output_text.delta",
                    item_id: msgId,
                    output_index: 0,
                    content_index: 0,
                    delta,
                  });
                }
              } catch {
                // ignore non-JSON keepalive lines
              }
            }
          }

          sendEvent({
            type: "response.output_text.done",
            item_id: msgId,
            output_index: 0,
            content_index: 0,
            text: fullText,
          });
          sendEvent({ type: "response.completed" });
          res.end();
        } catch (err) {
          if (abortController.signal.aborted) {
            res.end();
            return;
          }
          if (!res.headersSent) {
            res.statusCode = 502;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error: { message: err instanceof Error ? err.message : "Upstream error" },
              }),
            );
          } else {
            res.write(`data: ${JSON.stringify({ type: "error", message: "Stream interrupted" })}\n\n`);
            res.end();
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), vizdownChatApiPlugin()],
  server: {
    port: 4173,
  },
});
