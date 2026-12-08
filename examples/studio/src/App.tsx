import { VizdownStream, type ActionEvent, type VizdownTheme } from "@vizdown/react";
import "@vizdown/react/styles.css";
import { getVizdownEditorialPrompt } from "@vizdown/skills";
import {
  ArrowLeftRight,
  ArrowUp,
  BookOpen,
  Check,
  Clock,
  Code2,
  Copy,
  Cpu,
  GitBranch,
  KeyRound,
  Landmark,
  Layers,
  LayoutGrid,
  MapPinned,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Square,
  SquarePen,
  Sun,
  Trash2,
  TrendingDown,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { GALLERY_DEMOS, GOLDEN_BENCHMARK_MARKDOWN } from "./data/benchmarks";
import {
  fetchServerConfig,
  loadSettings,
  loadThreads,
  saveSettings,
  saveThreads,
  streamChatCompletion,
  type ChatMessage,
  type ChatThread,
  type LlmSettings,
  type ServerConfig,
} from "./lib/chat";
import "./studio.css";

type StudioView = "chat" | "benchmark" | "gallery" | "playground";

interface StarterItem {
  id: string;
  label: string;
  prompt: string;
  icon: LucideIcon;
  offlineBenchmark?: boolean;
}

const STARTERS: StarterItem[] = [
  {
    id: "japan",
    label: "日本泡沫破灭后，国家是如何继续运转的？",
    prompt: "日本泡沫破灭后，国家是如何继续运转的？请用清晰的结构化信息图和克制的排版讲透核心机制。",
    icon: Landmark,
    offlineBenchmark: true,
  },
  {
    id: "inference",
    label: "拆解近三年大模型推理成本的演变",
    prompt: "请拆解 2023–2026 年大模型推理成本的下降轨迹、核心驱动因素与典型指标对比。",
    icon: TrendingDown,
  },
  {
    id: "crisis",
    label: "剖析金融危机传导链与救助资金分配",
    prompt: "请分析典型银行流动性危机的因果传导链，并给出政府救助资金安排的结构拆解。",
    icon: GitBranch,
  },
  {
    id: "react-vue",
    label: "对比 React 与 Vue 的现代架构演进",
    prompt: "从编译期优化、响应式心智模型和生态演进对比 React 与 Vue，附关键时间轴与对比卡。",
    icon: ArrowLeftRight,
  },
  {
    id: "harness",
    label: "画出现代 AI Agent Harness 架构分层",
    prompt: "请拆解现代 AI Agent Harness 的三层架构（模型接入层 → 编排与工具总线 → 渲染与沙箱执行层）。",
    icon: Layers,
  },
  {
    id: "compound",
    label: "做个可交互的复利与定投测算器",
    prompt: "帮我做一个可直接在页面拖动滑块实时计算的复利与定投测算工具（包含本金、年化收益率、年限滑块）。",
    icon: Sliders,
  },
  {
    id: "kyoto",
    label: "规划 3 天京都秋季慢游与预算拆解",
    prompt: "帮我规划一个 3 天京都秋季慢游行程，包含每日节奏时间轴与交通/住宿/餐饮预算比例拆解。",
    icon: MapPinned,
  },
  {
    id: "chips",
    label: "梳理 AI 算力芯片格局与核心指标",
    prompt: "梳理当前 AI 训练与推理芯片的核心指标、生态格局对比与演进时间线。",
    icon: Cpu,
  },
];

const DEFAULT_PLAYGROUND = `## 即时混合流编辑实验

在左侧自由修改 **Markdown 正文** 与 **\`\`\`viz** 信息图块，右侧会零延迟同步渲染 [[cite:Vizdown Spec]]。

\`\`\`viz
root = BreakdownCard("AI 助手单次长回答 Token 分配建议", "2,000 tokens", [{label: "高质量正文叙述", value: 1400, displayValue: "1,400 tok", color: "slate"}, {label: "信息图数据块", value: 420, displayValue: "420 tok", color: "sage"}, {label: "来源引用与表格", value: 180, displayValue: "180 tok", color: "amber"}], "克制使用卡片，让视觉结构真正服务阅读。")
\`\`\`
`;

function VizdownMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden>
      <rect x="2" y="2" width="24" height="24" rx="7" stroke="currentColor" strokeWidth="1.9" />
      <path d="M8.5 10.5L12.5 18.5L16.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="19.5" cy="17.5" r="2" fill="currentColor" />
    </svg>
  );
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function App() {
  const [view, setView] = useState<StudioView>("chat");
  const [theme, setTheme] = useState<VizdownTheme>("light");
  const [toast, setToast] = useState<string>("");
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);

  // Settings & Server Config
  const [serverConfig, setServerConfig] = useState<ServerConfig>({
    hasServerKey: false,
    defaultBaseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
  });
  const [settings, setSettings] = useState<LlmSettings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [draftSettings, setDraftSettings] = useState<LlmSettings>(settings);

  // Threads & Active Chat
  const [threads, setThreads] = useState<ChatThread[]>(() => loadThreads());
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [input, setInput] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [rawOpenMap, setRawOpenMap] = useState<Record<string, boolean>>({});
  const abortRef = useRef<AbortController | null>(null);
  const offlineTimerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Benchmark Replay State
  const [cursor, setCursor] = useState<number>(GOLDEN_BENCHMARK_MARKDOWN.length);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 3>(1);

  // Playground State
  const [editorText, setEditorText] = useState<string>(DEFAULT_PLAYGROUND);

  const systemPrompt = useMemo(() => getVizdownEditorialPrompt(), []);
  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId],
  );
  const hasApiKey = Boolean(settings.apiKey.trim() || serverConfig.hasServerKey);
  const effectiveModel = settings.model.trim() || serverConfig.defaultModel || "deepseek-chat";

  useEffect(() => {
    void fetchServerConfig().then((cfg) => {
      setServerConfig(cfg);
      setSettings((prev) => {
        if (!prev.apiKey && cfg.hasServerKey) {
          return {
            apiKey: "",
            baseUrl: prev.baseUrl || cfg.defaultBaseUrl,
            model: prev.model || cfg.defaultModel,
          };
        }
        return prev;
      });
    });
  }, []);

  useEffect(() => {
    saveThreads(threads);
  }, [threads]);

  // Benchmark player loop
  useEffect(() => {
    if (!playing) return;
    if (cursor >= GOLDEN_BENCHMARK_MARKDOWN.length) {
      setPlaying(false);
      return;
    }
    const step = speed === 3 ? 28 : 9;
    const timer = window.setTimeout(() => {
      setCursor((prev) => Math.min(GOLDEN_BENCHMARK_MARKDOWN.length, prev + step));
    }, 24);
    return () => window.clearTimeout(timer);
  }, [playing, cursor, speed]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 2600);
  };

  const stopActiveStream = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (offlineTimerRef.current !== null) {
      window.clearInterval(offlineTimerRef.current);
      offlineTimerRef.current = null;
    }
    setIsSending(false);
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThreadId
          ? { ...t, messages: t.messages.map((m) => (m.streaming ? { ...m, streaming: false } : m)) }
          : t,
      ),
    );
  };

  const handleNewChat = () => {
    stopActiveStream();
    setActiveThreadId(null);
    setInput("");
    setView("chat");
    setHistoryOpen(false);
  };

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    });
  };

  const runOfflineGoldenReplay = (promptText: string) => {
    stopActiveStream();
    const threadId = makeId("thread");
    const userMsg: ChatMessage = { id: makeId("u"), role: "user", content: promptText };
    const assistantId = makeId("a");
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      streaming: true,
    };

    const newThread: ChatThread = {
      id: threadId,
      title: "日本泡沫破灭后运作方式（内置黄金流演示）",
      updatedAt: Date.now(),
      messages: [userMsg, assistantMsg],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(threadId);
    setView("chat");
    setIsSending(true);

    let pos = 0;
    offlineTimerRef.current = window.setInterval(() => {
      pos = Math.min(GOLDEN_BENCHMARK_MARKDOWN.length, pos + 24);
      const slice = GOLDEN_BENCHMARK_MARKDOWN.slice(0, pos);
      const done = pos >= GOLDEN_BENCHMARK_MARKDOWN.length;
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === assistantId ? { ...m, content: slice, streaming: !done } : m,
                ),
              }
            : t,
        ),
      );
      if (done) {
        if (offlineTimerRef.current !== null) {
          window.clearInterval(offlineTimerRef.current);
          offlineTimerRef.current = null;
        }
        setIsSending(false);
      }
    }, 24);
  };

  const sendMessage = async (rawPrompt: string, options?: { offlineBenchmark?: boolean }) => {
    const prompt = rawPrompt.trim();
    if (!prompt || isSending) return;

    // If user hasn't configured DeepSeek key yet and clicks the Japan benchmark starter, run live offline replay!
    if (!hasApiKey && options?.offlineBenchmark) {
      runOfflineGoldenReplay(prompt);
      return;
    }

    if (!hasApiKey) {
      setDraftSettings(settings);
      setSettingsOpen(true);
      showToast("请先填入 DeepSeek API Key，或配置本地 .env.local");
      return;
    }

    let threadId = activeThreadId;
    const priorMessages = activeThread ? activeThread.messages : [];
    const userMsg: ChatMessage = { id: makeId("u"), role: "user", content: prompt };
    const assistantId = makeId("a");
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      reasoning: "",
      streaming: true,
    };

    if (!threadId) {
      threadId = makeId("thread");
      const created: ChatThread = {
        id: threadId,
        title: prompt.slice(0, 28),
        updatedAt: Date.now(),
        messages: [userMsg, assistantMsg],
      };
      setThreads((prev) => [created, ...prev]);
      setActiveThreadId(threadId);
    } else {
      const targetId = threadId;
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetId
            ? { ...t, updatedAt: Date.now(), messages: [...t.messages, userMsg, assistantMsg] }
            : t,
        ),
      );
    }

    setInput("");
    setView("chat");
    setIsSending(true);
    scrollToBottom();

    const controller = new AbortController();
    abortRef.current = controller;

    const historyPayload = [
      ...priorMessages
        .filter((m) => !m.error && m.content.trim().length > 0)
        .map((m) => ({ role: m.role, content: m.content })),
      { role: "user" as const, content: prompt },
    ];

    const targetThreadId = threadId;

    try {
      await streamChatCompletion({
        messages: historyPayload,
        systemPrompt,
        settings,
        signal: controller.signal,
        onDelta: ({ content, reasoning }) => {
          setThreads((prev) =>
            prev.map((t) =>
              t.id === targetThreadId
                ? {
                    ...t,
                    messages: t.messages.map((m) =>
                      m.id === assistantId
                        ? {
                            ...m,
                            content: content ? m.content + content : m.content,
                            reasoning: reasoning ? (m.reasoning ?? "") + reasoning : m.reasoning,
                          }
                        : m,
                    ),
                  }
                : t,
            ),
          );
        },
      });
    } catch (err) {
      if (!controller.signal.aborted) {
        const message = err instanceof Error ? err.message : "请求失败";
        setThreads((prev) =>
          prev.map((t) =>
            t.id === targetThreadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === assistantId ? { ...m, error: message, streaming: false } : m,
                  ),
                }
              : t,
          ),
        );
      }
    } finally {
      abortRef.current = null;
      setIsSending(false);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === assistantId ? { ...m, streaming: false } : m,
                ),
              }
            : t,
        ),
      );
    }
  };

  const handleAction = (event: ActionEvent) => {
    if (event.type === "continue_conversation" && event.humanFriendlyMessage) {
      void sendMessage(event.humanFriendlyMessage);
      return;
    }
    showToast(`Action: ${event.type}${event.humanFriendlyMessage ? ` · ${event.humanFriendlyMessage}` : ""}`);
  };

  const copyEditorialPrompt = async () => {
    try {
      await navigator.clipboard.writeText(systemPrompt);
      setCopiedPrompt(true);
      showToast(`已复制 Vizdown Skill Prompt（${systemPrompt.length} 字符）`);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      showToast("复制失败，请检查剪贴板权限");
    }
  };

  const openSettings = () => {
    setDraftSettings(settings);
    setSettingsOpen(true);
  };

  const commitSettings = () => {
    saveSettings(draftSettings);
    setSettings(draftSettings);
    setSettingsOpen(false);
    showToast(`已保存模型配置：${draftSettings.model}`);
  };

  const streamedBenchmark = GOLDEN_BENCHMARK_MARKDOWN.slice(0, cursor);
  const progressPct = Math.round((cursor / GOLDEN_BENCHMARK_MARKDOWN.length) * 100);
  const isBenchmarkStreaming = playing && cursor < GOLDEN_BENCHMARK_MARKDOWN.length;

  return (
    <div className="st-shell" data-studio-theme={theme} data-theme={theme}>
      {/* Top Bar — mirrors openui.com/demo/intelligent-ui */}
      <header className="st-topbar">
        <button type="button" className="st-brand" onClick={handleNewChat}>
          <VizdownMark size={22} />
          <span>Vizdown</span>
        </button>

        <div className="st-topbar-right">
          <button type="button" className="st-pill-btn" onClick={copyEditorialPrompt}>
            {copiedPrompt ? <Check size={14} /> : <Copy size={14} />}
            <span>Copy prompt</span>
          </button>

          <button type="button" className="st-pill-btn" onClick={openSettings}>
            <span className={`st-status-dot${hasApiKey ? " is-ready" : ""}`} />
            <span>{hasApiKey ? effectiveModel : "DeepSeek API Key"}</span>
          </button>

          <button
            type="button"
            className="st-pill-btn"
            aria-label="Toggle theme"
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
          >
            {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}
          </button>
        </div>
      </header>

      {/* Body: Left Slim Rail + Rounded Canvas */}
      <div className="st-body">
        <aside className="st-rail" aria-label="Workspace navigation">
          <button
            type="button"
            className="st-rail-btn is-primary"
            title="New chat"
            onClick={handleNewChat}
          >
            <SquarePen size={16} />
          </button>

          <button
            type="button"
            className={`st-rail-btn${historyOpen ? " is-active" : ""}`}
            title="Chat history"
            onClick={() => {
              setView("chat");
              setHistoryOpen((o) => !o);
            }}
          >
            <Clock size={17} />
          </button>

          <div className="st-rail-divider" />

          <button
            type="button"
            className={`st-rail-btn${view === "benchmark" ? " is-active" : ""}`}
            title="Golden Benchmark (日本泡沫破灭)"
            onClick={() => {
              setHistoryOpen(false);
              setView("benchmark");
            }}
          >
            <BookOpen size={17} />
          </button>

          <button
            type="button"
            className={`st-rail-btn${view === "gallery" ? " is-active" : ""}`}
            title="Component Gallery"
            onClick={() => {
              setHistoryOpen(false);
              setView("gallery");
            }}
          >
            <LayoutGrid size={17} />
          </button>

          <button
            type="button"
            className={`st-rail-btn${view === "playground" ? " is-active" : ""}`}
            title="Live Hybrid Playground"
            onClick={() => {
              setHistoryOpen(false);
              setView("playground");
            }}
          >
            <Code2 size={17} />
          </button>

          <div className="st-rail-spacer" />

          <button
            type="button"
            className="st-rail-btn"
            title="Model & API Key Settings"
            onClick={openSettings}
          >
            <KeyRound size={17} />
          </button>
        </aside>

        <main className="st-canvas">
          {/* History Drawer */}
          {historyOpen ? (
            <div className="st-drawer-backdrop" onClick={() => setHistoryOpen(false)}>
              <div className="st-drawer" onClick={(e) => e.stopPropagation()}>
                <div className="st-drawer-head">
                  <span>Recent chats</span>
                  <button type="button" className="st-mini-btn" onClick={() => setHistoryOpen(false)}>
                    <X size={14} />
                  </button>
                </div>
                <div className="st-drawer-list">
                  {threads.length === 0 ? (
                    <div style={{ padding: "12px 8px", fontSize: 13, color: "var(--st-muted)" }}>
                      暂无对话记录
                    </div>
                  ) : (
                    threads.map((t) => (
                      <div
                        key={t.id}
                        className={`st-drawer-item${t.id === activeThreadId ? " is-active" : ""}`}
                        onClick={() => {
                          setActiveThreadId(t.id);
                          setView("chat");
                          setHistoryOpen(false);
                        }}
                      >
                        <span className="st-drawer-item-title">{t.title}</span>
                        <button
                          type="button"
                          className="st-mini-btn"
                          title="Delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            setThreads((prev) => prev.filter((item) => item.id !== t.id));
                            if (activeThreadId === t.id) setActiveThreadId(null);
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {/* VIEW 1: Chat Portal (Default) */}
          {view === "chat" ? (
            !activeThread ? (
              <div className="st-scroll">
                <div className="st-welcome">
                  <div className="st-welcome-hero">
                    <div className="st-welcome-emblem">
                      <VizdownMark size={30} />
                    </div>
                    <h1 className="st-welcome-title">What can I help with?</h1>
                  </div>

                  <div className="st-composer-wrap">
                    <form
                      className="st-composer"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void sendMessage(input);
                      }}
                    >
                      <textarea
                        className="st-composer-input"
                        rows={1}
                        placeholder="Ask anything..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            void sendMessage(input);
                          }
                        }}
                      />
                      <button
                        type="submit"
                        className="st-send-btn"
                        disabled={!input.trim()}
                        aria-label="Send message"
                      >
                        <ArrowUp size={16} strokeWidth={2.2} />
                      </button>
                    </form>
                  </div>

                  <div className="st-starters">
                    {STARTERS.map((s) => {
                      const Icon = s.icon;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          className="st-starter-card"
                          onClick={() => void sendMessage(s.prompt, { offlineBenchmark: s.offlineBenchmark })}
                        >
                          <Icon size={16} className="st-starter-icon" strokeWidth={1.7} />
                          <span className="st-starter-label">{s.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="st-scroll" ref={scrollRef}>
                  <div className="st-thread">
                    {activeThread.messages.map((msg) =>
                      msg.role === "user" ? (
                        <div className="st-msg-user" key={msg.id}>
                          {msg.content}
                        </div>
                      ) : (
                        <div className="st-msg-assistant" key={msg.id}>
                          {msg.reasoning ? (
                            <details className="st-reasoning-box" open={msg.streaming && !msg.content}>
                              <summary>深度思考过程</summary>
                              <div className="st-reasoning-body">{msg.reasoning}</div>
                            </details>
                          ) : null}

                          {msg.error ? (
                            <div className="st-msg-error">
                              <strong>请求失败：</strong> {msg.error}
                            </div>
                          ) : (
                            <VizdownStream
                              content={msg.content}
                              isStreaming={Boolean(msg.streaming)}
                              theme={theme}
                              onAction={handleAction}
                            />
                          )}

                          {!msg.streaming && msg.content ? (
                            <>
                              <div className="st-msg-actions">
                                <button
                                  type="button"
                                  className="st-mini-btn"
                                  onClick={async () => {
                                    await navigator.clipboard.writeText(msg.content);
                                    showToast("已复制原始 Vizdown 输出");
                                  }}
                                >
                                  <Copy size={12} />
                                  <span>复制源码</span>
                                </button>
                                <button
                                  type="button"
                                  className="st-mini-btn"
                                  onClick={() =>
                                    setRawOpenMap((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                                  }
                                >
                                  <Code2 size={12} />
                                  <span>{rawOpenMap[msg.id] ? "隐藏源码" : "查看原始流"}</span>
                                </button>
                              </div>
                              {rawOpenMap[msg.id] ? (
                                <pre className="st-raw-source">{msg.content}</pre>
                              ) : null}
                            </>
                          ) : null}
                        </div>
                      ),
                    )}
                  </div>
                </div>

                <div className="st-dock-footer">
                  <div className="st-composer-wrap is-docked">
                    <form
                      className="st-composer"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (isSending) {
                          stopActiveStream();
                        } else {
                          void sendMessage(input);
                        }
                      }}
                    >
                      <textarea
                        className="st-composer-input"
                        rows={1}
                        placeholder="Ask a follow-up..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            if (!isSending) void sendMessage(input);
                          }
                        }}
                      />
                      {isSending ? (
                        <button
                          type="button"
                          className="st-send-btn"
                          onClick={stopActiveStream}
                          aria-label="Stop generation"
                        >
                          <Square size={13} fill="currentColor" />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          className="st-send-btn"
                          disabled={!input.trim()}
                          aria-label="Send message"
                        >
                          <ArrowUp size={16} strokeWidth={2.2} />
                        </button>
                      )}
                    </form>
                  </div>
                  <div className="st-dock-meta">
                    <span>Vizdown Hybrid Stream · OpenUI 1.0 + Streamdown</span>
                    <span>{hasApiKey ? `Model: ${effectiveModel}` : "未配置 API Key（点击右上角配置 DeepSeek）"}</span>
                  </div>
                </div>
              </>
            )
          ) : null}

          {/* VIEW 2: Golden Benchmark */}
          {view === "benchmark" ? (
            <div className="st-scroll">
              <div className="st-benchmark-wrap">
                <div className="st-player-bar">
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13.5 }}>
                    <strong>黄金基准复刻：日本泡沫破灭后运作方式</strong>
                    <span style={{ color: "var(--st-muted)" }}>· {progressPct}%</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                      type="button"
                      className="st-pill-btn st-pill-btn-solid"
                      onClick={() => {
                        setCursor(0);
                        setPlaying(true);
                      }}
                    >
                      <RotateCcw size={13} />
                      <span>模拟流式回放</span>
                    </button>
                    {cursor < GOLDEN_BENCHMARK_MARKDOWN.length ? (
                      <button type="button" className="st-pill-btn" onClick={() => setPlaying((p) => !p)}>
                        {playing ? <Pause size={13} /> : <Play size={13} />}
                        <span>{playing ? "暂停" : "继续"}</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="st-pill-btn"
                      onClick={() => setSpeed((s) => (s === 1 ? 3 : 1))}
                    >
                      <span>{speed}x</span>
                    </button>
                  </div>
                  <div className="st-progress-track">
                    <div className="st-progress-fill" style={{ width: `${progressPct}%` }} />
                  </div>
                </div>

                <VizdownStream
                  content={streamedBenchmark}
                  isStreaming={isBenchmarkStreaming}
                  theme={theme}
                  onAction={handleAction}
                />
              </div>
            </div>
          ) : null}

          {/* VIEW 3: Component Gallery */}
          {view === "gallery" ? (
            <div className="st-scroll">
              <div className="st-gallery-wrap">
                <div>
                  <h1 style={{ margin: "0 0 6px", fontSize: 22 }}>Vizdown Component Gallery</h1>
                  <p style={{ margin: 0, color: "var(--st-muted)", fontSize: 14 }}>
                    9 类编辑级信息图原语 + OpenUI 1.0 全量交互能力（共享同一渲染运行时与双主题 Tokens）。
                  </p>
                </div>
                {GALLERY_DEMOS.map((demo) => (
                  <section className="st-gallery-card" key={demo.id}>
                    <header>
                      <h2>{demo.title}</h2>
                      <p>{demo.note}</p>
                    </header>
                    <VizdownStream content={demo.markdown} theme={theme} onAction={handleAction} />
                    <details style={{ fontSize: 12.5, color: "var(--st-muted)" }}>
                      <summary style={{ cursor: "pointer" }}>查看 Vizdown / OpenUI Lang 源码</summary>
                      <pre className="st-raw-source" style={{ marginTop: 8 }}>{demo.markdown}</pre>
                    </details>
                  </section>
                ))}
              </div>
            </div>
          ) : null}

          {/* VIEW 4: Split Playground */}
          {view === "playground" ? (
            <div className="st-scroll">
              <div className="st-playground">
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, fontWeight: 600, color: "var(--st-muted)" }}>
                    <span>Hybrid Markdown + ```viz 源码</span>
                    <button
                      type="button"
                      className="st-pill-btn"
                      onClick={() =>
                        setEditorText(
                          `## 容错降级测试\n\n故意损坏括号语法，验证单块异常自动降级：\n\n\`\`\`viz\nroot = BrokenWidget("核心指标：99.9%", "异常永不崩溃", ???\n\`\`\``,
                        )
                      }
                    >
                      测试异常降级
                    </button>
                  </div>
                  <textarea
                    className="st-editor"
                    value={editorText}
                    onChange={(e) => setEditorText(e.target.value)}
                    spellCheck={false}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--st-muted)" }}>实时渲染预览</div>
                  <div className="st-preview-box">
                    <VizdownStream content={editorText} theme={theme} onAction={handleAction} />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </main>
      </div>

      {/* Model / DeepSeek API Key Settings Modal */}
      {settingsOpen ? (
        <div className="st-modal-backdrop" onClick={() => setSettingsOpen(false)}>
          <div className="st-modal" onClick={(e) => e.stopPropagation()}>
            <div className="st-modal-head">
              <h2>模型与 API 配置（OpenAI 兼容）</h2>
              <button type="button" className="st-mini-btn" onClick={() => setSettingsOpen(false)}>
                <X size={16} />
              </button>
            </div>

            {serverConfig.hasServerKey ? (
              <div
                style={{
                  padding: "8px 12px",
                  borderRadius: 10,
                  background: "var(--st-panel)",
                  fontSize: 12.5,
                  color: "var(--st-positive)",
                }}
              >
                ✓ 已检测到本地服务端 `.env.local` 中的 API Key，留空下方 Key 即可直接使用。
              </div>
            ) : null}

            <div className="st-preset-row">
              <button
                type="button"
                className="st-preset-chip"
                onClick={() =>
                  setDraftSettings((s) => ({
                    ...s,
                    baseUrl: "https://api.deepseek.com/v1",
                    model: "deepseek-chat",
                  }))
                }
              >
                DeepSeek Chat
              </button>
              <button
                type="button"
                className="st-preset-chip"
                onClick={() =>
                  setDraftSettings((s) => ({
                    ...s,
                    baseUrl: "https://api.deepseek.com/v1",
                    model: "deepseek-reasoner",
                  }))
                }
              >
                DeepSeek Reasoner
              </button>
              <button
                type="button"
                className="st-preset-chip"
                onClick={() =>
                  setDraftSettings((s) => ({
                    ...s,
                    baseUrl: "https://openrouter.ai/api/v1",
                    model: "deepseek/deepseek-chat-v3-0324",
                  }))
                }
              >
                OpenRouter
              </button>
              <button
                type="button"
                className="st-preset-chip"
                onClick={() =>
                  setDraftSettings((s) => ({
                    ...s,
                    baseUrl: "http://localhost:11434/v1",
                    model: "qwen2.5:14b",
                    apiKey: s.apiKey || "ollama",
                  }))
                }
              >
                Local Ollama
              </button>
            </div>

            <div className="st-field">
              <label htmlFor="st-apikey">API Key（仅存本机浏览器 / 走本地 Vite 代理）</label>
              <input
                id="st-apikey"
                type="password"
                placeholder={serverConfig.hasServerKey ? "使用服务端 .env.local（也可在此覆盖）" : "sk-..."}
                value={draftSettings.apiKey}
                onChange={(e) => setDraftSettings((s) => ({ ...s, apiKey: e.target.value }))}
              />
            </div>

            <div className="st-field">
              <label htmlFor="st-baseurl">Base URL</label>
              <input
                id="st-baseurl"
                type="text"
                value={draftSettings.baseUrl}
                onChange={(e) => setDraftSettings((s) => ({ ...s, baseUrl: e.target.value }))}
              />
            </div>

            <div className="st-field">
              <label htmlFor="st-model">Model ID</label>
              <input
                id="st-model"
                type="text"
                value={draftSettings.model}
                onChange={(e) => setDraftSettings((s) => ({ ...s, model: e.target.value }))}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="st-pill-btn" onClick={() => setSettingsOpen(false)}>
                取消
              </button>
              <button type="button" className="st-pill-btn st-pill-btn-solid" onClick={commitSettings}>
                保存配置
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="st-toast" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
