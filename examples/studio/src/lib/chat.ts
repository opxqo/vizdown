export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  reasoning?: string;
  streaming?: boolean;
  error?: string;
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface LlmSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ServerConfig {
  hasServerKey: boolean;
  defaultBaseUrl: string;
  defaultModel: string;
}

const THREADS_KEY = "vizdown_studio_threads_v1";
const SETTINGS_KEY = "vizdown_studio_llm_settings_v1";

export function loadThreads(): ChatThread[] {
  try {
    const raw = localStorage.getItem(THREADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatThread[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveThreads(threads: ChatThread[]): void {
  try {
    const cleaned = threads.slice(0, 30).map((t) => ({
      ...t,
      messages: t.messages.map((m) => ({ ...m, streaming: false })),
    }));
    localStorage.setItem(THREADS_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSettings(): LlmSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return { apiKey: "", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-chat" };
    }
    const parsed = JSON.parse(raw) as Partial<LlmSettings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
      baseUrl: typeof parsed.baseUrl === "string" && parsed.baseUrl.trim() ? parsed.baseUrl : "https://api.deepseek.com/v1",
      model: typeof parsed.model === "string" && parsed.model.trim() ? parsed.model : "deepseek-chat",
    };
  } catch {
    return { apiKey: "", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-chat" };
  }
}

export function saveSettings(settings: LlmSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchServerConfig(): Promise<ServerConfig> {
  try {
    const res = await fetch("/api/config");
    if (!res.ok) throw new Error("config fetch failed");
    return (await res.json()) as ServerConfig;
  } catch {
    return {
      hasServerKey: false,
      defaultBaseUrl: "https://api.deepseek.com/v1",
      defaultModel: "deepseek-chat",
    };
  }
}

export interface StreamChatParams {
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  systemPrompt: string;
  settings: LlmSettings;
  signal: AbortSignal;
  onDelta: (delta: { content?: string; reasoning?: string }) => void;
}

/**
 * Streams OpenAI-compatible / DeepSeek SSE responses from `/api/chat`.
 * Supports both `delta.content` and DeepSeek R1/Reasoner `delta.reasoning_content`.
 */
export async function streamChatCompletion({
  messages,
  systemPrompt,
  settings,
  signal,
  onDelta,
}: StreamChatParams): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages,
      systemPrompt,
      apiKey: settings.apiKey || undefined,
      baseUrl: settings.baseUrl || undefined,
      model: settings.model || undefined,
    }),
    signal,
  });

  if (!res.ok) {
    let errMessage = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { error?: string | { message?: string } };
      if (typeof data.error === "string") errMessage = data.error;
      else if (data.error?.message) errMessage = data.error.message;
    } catch {
      const txt = await res.text().catch(() => "");
      if (txt) errMessage = txt;
    }
    throw new Error(errMessage);
  }

  if (!res.body) {
    throw new Error("Empty response stream from server");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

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
      if (payload === "[DONE]") return;
      try {
        const json = JSON.parse(payload) as {
          choices?: Array<{
            delta?: {
              content?: string | null;
              reasoning_content?: string | null;
            };
          }>;
        };
        const delta = json.choices?.[0]?.delta;
        if (!delta) continue;
        if (delta.reasoning_content) {
          onDelta({ reasoning: delta.reasoning_content });
        }
        if (delta.content) {
          onDelta({ content: delta.content });
        }
      } catch {
        // Ignore partial or non-JSON keepalive SSE comments
      }
    }
  }
}
