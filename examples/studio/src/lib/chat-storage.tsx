// Adapted from thesysdev/open-intelligent-ui (MIT License, Copyright (c) 2026 Thesys Inc.)
import { useThread, useThreadList, type ChatStorage, type Message, type Thread } from "@openuidev/react-ui";
import { useEffect } from "react";

const VERSION = "v2";
const threadsKey = (prefix: string) => `${prefix}:${VERSION}:threads`;
const messagesKeyFor = (prefix: string) => (id: string) => `${prefix}:${VERSION}:messages:${id}`;
const MAX_THREADS = 50;

function deleteOlderChats(prefix: string) {
  try {
    const current = `${prefix}:${VERSION}:`;
    const stale = Object.keys(localStorage).filter((k) => k.startsWith(`${prefix}:`) && !k.startsWith(current));
    for (const key of stale) localStorage.removeItem(key);
  } catch {
    // Blocked storage: nothing was saved to delete.
  }
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Full or blocked storage: the chat keeps working, unsaved.
  }
}

const titleOf = (message: Message) => {
  const text = typeof message.content === "string" ? message.content : "";
  return text.replace(/\s+/g, " ").trim().slice(0, 60) || "New chat";
};

export function localChatStorage(prefix = "vizdown"): ChatStorage {
  deleteOlderChats(prefix);
  const THREADS = threadsKey(prefix);
  const messagesKey = messagesKeyFor(prefix);
  return {
    thread: {
      async listThreads() {
        return { threads: read<Thread[]>(THREADS, []) };
      },
      async createThread(firstMessage) {
        const thread: Thread = {
          id: crypto.randomUUID(),
          title: titleOf(firstMessage as Message),
          createdAt: new Date().toISOString(),
        };
        const threads = [thread, ...read<Thread[]>(THREADS, [])];
        for (const old of threads.slice(MAX_THREADS)) localStorage.removeItem(messagesKey(old.id));
        write(THREADS, threads.slice(0, MAX_THREADS));
        write(messagesKey(thread.id), [firstMessage]);
        return thread;
      },
      async getMessages(threadId) {
        return read<Message[]>(messagesKey(threadId), []);
      },
      async updateThread(thread) {
        write(
          THREADS,
          read<Thread[]>(THREADS, []).map((t) => (t.id === thread.id ? { ...t, ...thread, isPending: undefined } : t)),
        );
        return thread;
      },
      async deleteThread(id) {
        write(THREADS, read<Thread[]>(THREADS, []).filter((t) => t.id !== id));
        try {
          localStorage.removeItem(messagesKey(id));
        } catch {}
      },
    },
  };
}

export function SaveMessages({ prefix = "vizdown" }: { prefix?: string } = {}) {
  const messages = useThread((s) => s.messages);
  const isRunning = useThread((s) => s.isRunning);
  const threadId = useThreadList((s) => s.selectedThreadId);
  useEffect(() => {
    if (threadId && !isRunning && messages.length > 0) write(messagesKeyFor(prefix)(threadId), messages);
  }, [threadId, isRunning, messages, prefix]);
  return null;
}
