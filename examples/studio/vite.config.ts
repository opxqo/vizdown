import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";

const studioDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(studioDir, "../..");

interface ChatMessageInput {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  messages?: ChatMessageInput[];
  systemPrompt?: string;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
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

function vizdownChatApiPlugin(): Plugin {
  const getServerEnv = () => {
    const rootEnv = loadEnv("development", repoRoot, "");
    const localEnv = loadEnv("development", studioDir, "");
    const merged = { ...rootEnv, ...localEnv, ...process.env };
    const apiKey = merged.DEEPSEEK_API_KEY || merged.LLM_API_KEY || "";
    const baseUrl = merged.LLM_BASE_URL || merged.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1";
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
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        const cfg = getServerEnv();
        let body: ChatRequestBody;
        try {
          body = await readJsonBody(req);
        } catch {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Invalid JSON body" }));
          return;
        }

        const apiKey = (body.apiKey || cfg.apiKey || "").trim();
        const baseUrl = (body.baseUrl || cfg.baseUrl || "https://api.deepseek.com/v1").trim().replace(/\/+$/, "");
        const model = (body.model || cfg.model || "deepseek-chat").trim();

        if (!apiKey) {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              error: "Missing API Key. Set DEEPSEEK_API_KEY in .env.local or configure it in Studio Settings.",
            }),
          );
          return;
        }

        const messages: ChatMessageInput[] = [];
        if (body.systemPrompt?.trim()) {
          messages.push({ role: "system", content: body.systemPrompt.trim() });
        }
        if (Array.isArray(body.messages)) {
          for (const m of body.messages) {
            if ((m.role === "user" || m.role === "assistant") && typeof m.content === "string") {
              messages.push({ role: m.role, content: m.content });
            }
          }
        }

        if (messages.length === 0) {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "messages must be a non-empty array" }));
          return;
        }

        const abortController = new AbortController();
        req.on("close", () => abortController.abort());

        try {
          const upstream = await fetch(`${baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model,
              messages,
              stream: true,
            }),
            signal: abortController.signal,
          });

          if (!upstream.ok || !upstream.body) {
            const errText = await upstream.text().catch(() => upstream.statusText);
            res.statusCode = upstream.status || 502;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: errText || `Upstream HTTP ${upstream.status}` }));
            return;
          }

          res.statusCode = 200;
          res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
          res.setHeader("Cache-Control", "no-cache, no-transform");
          res.setHeader("Connection", "keep-alive");

          const reader = upstream.body.getReader();
          const decoder = new TextDecoder();
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            res.write(decoder.decode(value, { stream: true }));
          }
          res.end();
        } catch (err) {
          if (abortController.signal.aborted) {
            res.end();
            return;
          }
          res.statusCode = 502;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : "Failed to connect to upstream LLM endpoint",
            }),
          );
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
