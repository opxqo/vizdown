// Portal UI adapted verbatim from thesysdev/open-intelligent-ui (MIT License, Copyright (c) 2026 Thesys Inc.)
import "@openuidev/react-ui/styles/index.css";
import "@vizdown/react/styles.css";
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
import { vizdownLibrary, VizdownStream } from "@vizdown/react";
import {
  ChartColumn,
  ChefHat,
  Dog,
  Drum,
  Hammer,
  MapPinned,
  Plane,
  UtensilsCrossed,
} from "lucide-react";
import { useCallback, useMemo } from "react";
import { localChatStorage, SaveMessages } from "./lib/chat-storage";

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
        library={vizdownLibrary}
        onAction={handleAction}
      />
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider mode="light">
      <div className="chat-shell">
        <AgentInterface
          llm={llm}
          storage={storage}
          componentLibrary={vizdownLibrary}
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
