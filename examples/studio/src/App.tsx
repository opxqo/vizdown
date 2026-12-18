// Portal UI adapted verbatim from thesysdev/open-intelligent-ui (MIT License, Copyright (c) 2026 Thesys Inc.)
import "@openuidev/react-ui/styles/index.css";
import "@vizdown/react/styles.css";
import "@vizdown/react/extensions.css";
import "./globals.css";

import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import type { ActionEvent } from "@openuidev/react-lang";
import {
  AgentInterface,
  fetchLLM,
  openAIConversationMessageFormat,
  openAIResponsesAdapter,
  useThread,
  type AssistantMessageComponent,
} from "@openuidev/react-ui";
import { createVizdownLibrary, VizdownStream, type VizdownLocale, type VizdownTheme } from "@vizdown/react";
import { vizdownExtensionComponents, vizdownExtensionFunctions } from "@vizdown/react/extensions";
import {
  ChartColumn,
  ChefHat,
  Dog,
  Drum,
  Hammer,
  MapPinned,
  Pause,
  Plane,
  Play,
  RotateCcw,
  UtensilsCrossed,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EXTENSIONS_BENCHMARK_MARKDOWN } from "./data/extensions-benchmark";
import { localChatStorage, SaveMessages } from "./lib/chat-storage";

const studioLibrary = createVizdownLibrary({
  components: vizdownExtensionComponents,
  functions: vizdownExtensionFunctions,
});

// Keep the exact original open-intelligent-ui starters
const starters = [
  {
    displayText: "Build an IKEA KALLAX",
    prompt: "I just bought an IKEA KALLAX. Can you walk me through building it?",
    icon: <Hammer size={16} />,
  },
  {
    displayText: "Plan a day in San Francisco",
    prompt: "I'm in San Francisco for a day, plan a sightseeing route for me",
    icon: <MapPinned size={16} />,
  },
  {
    displayText: "Visit Kyoto in November",
    prompt: "Plan a slow four-day trip to Kyoto in November, with temples, gardens and a map",
    icon: <Plane size={16} />,
  },
  {
    displayText: "Plan a dinner menu",
    prompt: "Plan a dinner menu for friends, with a shopping list that scales with the number of guests",
    icon: <UtensilsCrossed size={16} />,
  },
  {
    displayText: "Cook a slow-roasted lamb",
    prompt: "Walk me through a slow-roasted lamb shoulder with potatoes and herbs",
    icon: <ChefHat size={16} />,
  },
  {
    displayText: "Design a dog vest",
    prompt: "Make a moodboard for a dog vest, with material options and colour choices",
    icon: <Dog size={16} />,
  },
  {
    displayText: "Build a sales dashboard",
    prompt: "Build an analytics dashboard over demo sales data, with a chart and a what-if scenario slider",
    icon: <ChartColumn size={16} />,
  },
  {
    displayText: "Jam in a drum lab",
    prompt: "Make a drum lab I can play: a 16-step sequencer with tempo, swing and a few performance pads",
    icon: <Drum size={16} />,
  },
];

const llm = fetchLLM({
  url: "/api/chat",
  streamAdapter: openAIResponsesAdapter(),
  messageFormat: openAIConversationMessageFormat,
});

const storage = typeof window === "undefined" ? undefined : localChatStorage("vizdown");

const VizdownAssistantMessage: AssistantMessageComponent = ({ message }) => {
  const messages = useThread((s) => s.messages);
  const isRunning = useThread((s) => s.isRunning);
  const processMessage = useThread((s) => s.processMessage);

  const lastAssistantId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i]?.role === "assistant") return messages[i].id;
    }
    return undefined;
  }, [messages]);

  const isStreaming = isRunning && lastAssistantId === message.id;
  const content = typeof message.content === "string" ? message.content : "";

  const handleAction = useCallback(
    (event: ActionEvent) => {
      if (event.type === "continue_conversation" && event.humanFriendlyMessage) {
        void processMessage({ role: "user", content: event.humanFriendlyMessage });
        return;
      }
      if (event.type === "open_url") {
        const raw = (event.params as { url?: unknown })?.url;
        if (typeof raw === "string" && /^https?:\/\//i.test(raw.trim())) {
          window.open(raw.trim(), "_blank", "noopener,noreferrer");
        }
      }
    },
    [processMessage],
  );

  if (!content) return null;

  return (
    <div style={{ width: "100%" }}>
      <VizdownStream
        content={content}
        isStreaming={isStreaming}
        theme="light"
        library={studioLibrary}
        onAction={handleAction}
      />
    </div>
  );
};

function ExtensionsReplayView({
  theme,
  locale,
  onThemeChange,
  onLocaleChange,
  onClose,
}: {
  theme: VizdownTheme;
  locale: VizdownLocale;
  onThemeChange: (next: VizdownTheme) => void;
  onLocaleChange: (next: VizdownLocale) => void;
  onClose: () => void;
}) {
  const total = EXTENSIONS_BENCHMARK_MARKDOWN.length;
  const [cursor, setCursor] = useState(total);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setCursor((prev) => {
        const next = Math.min(total, prev + 18);
        if (next >= total) setPlaying(false);
        return next;
      });
    }, 35);
    return () => window.clearInterval(timer);
  }, [playing, total]);

  const isStreaming = playing || cursor < total;
  const shown = EXTENSIONS_BENCHMARK_MARKDOWN.slice(0, cursor);

  return (
    <div className="replay-shell" data-theme={theme}>
      <header className="replay-bar">
        <div className="replay-bar__group">
          <strong>拓展组件回放</strong>
          <button
            type="button"
            className="replay-btn"
            onClick={() => {
              if (cursor >= total) setCursor(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            <span>{playing ? "暂停" : cursor >= total ? "重播" : "继续"}</span>
          </button>
          <button
            type="button"
            className="replay-btn"
            onClick={() => {
              setPlaying(false);
              setCursor(total);
            }}
          >
            <RotateCcw size={14} />
            <span>全文</span>
          </button>
          <span className="replay-meta">
            {cursor}/{total}
          </span>
        </div>
        <div className="replay-bar__group">
          <button
            type="button"
            className="replay-btn"
            onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "浅色" : "深色"}
          </button>
          <button
            type="button"
            className="replay-btn"
            onClick={() => onLocaleChange(locale === "zh" ? "en" : "zh")}
          >
            {locale === "zh" ? "EN" : "中文"}
          </button>
          <button type="button" className="replay-btn" onClick={onClose}>
            返回对话
          </button>
        </div>
      </header>
      <main className="replay-main">
        <VizdownStream
          content={shown}
          isStreaming={isStreaming}
          theme={theme}
          locale={locale}
          library={studioLibrary}
        />
      </main>
    </div>
  );
}

export function App() {
  const [mode, setMode] = useState<"chat" | "replay">("chat");
  const [replayTheme, setReplayTheme] = useState<VizdownTheme>("light");
  const [replayLocale, setReplayLocale] = useState<VizdownLocale>("zh");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "replay" && replayTheme === "dark");
    document.documentElement.lang = mode === "replay" ? replayLocale : "en";
  }, [mode, replayLocale, replayTheme]);

  if (mode === "replay") {
    return (
      <ExtensionsReplayView
        theme={replayTheme}
        locale={replayLocale}
        onThemeChange={setReplayTheme}
        onLocaleChange={setReplayLocale}
        onClose={() => setMode("chat")}
      />
    );
  }

  return (
    <ThemeProvider mode="light">
      <div className="chat-shell">
        <button type="button" className="studio-replay-trigger" onClick={() => setMode("replay")}>
          拓展组件
        </button>
        <AgentInterface
          llm={llm}
          storage={storage}
          componentLibrary={studioLibrary}
          components={{ AssistantMessage: VizdownAssistantMessage }}
          agentName="OpenUI"
          logoUrl="/shiro-face.svg"
          theme={{ mode: "light" }}
          starters={starters}
        >
          <AgentInterface.ThreadHeader showChatTitle={false} />
          <AgentInterface.Welcome
            image={<img src="/shiro-woodworker.svg" alt="" className="welcome-mascot" />}
            title="What can I help with?"
            starterVariant="card"
            glowAnimation
          />
          <SaveMessages prefix="vizdown" />
        </AgentInterface>
      </div>
    </ThemeProvider>
  );
}
