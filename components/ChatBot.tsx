"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircleMore, Send, Sparkles, Trash2, X } from "lucide-react";
import { usePathname } from "next/navigation";
import useAppStore from "../store/useAppStore";

type ChatMessage = {
  id?: string;
  role?: "user" | "assistant";
  content?: string;
  message?: string;
  timestamp?: number | string;
};

const quickQuestions = [
  "How do I report a pothole?",
  "Show me complaint status flow",
  "What does road condition score mean?",
  "How do I contact emergency services?",
];

function getMessageText(message: ChatMessage) {
  return message.content ?? message.message ?? "";
}

export default function ChatBot() {
  const pathname = usePathname();
  const store = useAppStore() as Record<string, unknown>;
  const chatHistory = ((store.chatHistory as ChatMessage[]) ?? []) as ChatMessage[];
  const isChatOpen =
    (store.isChatOpen as boolean | undefined) ??
    (store.chatOpen as boolean | undefined) ??
    false;
  const toggleChat =
    (store.toggleChat as (() => void) | undefined) ?? (() => {});
  const addChatMessage =
    (store.addChatMessage as ((message: ChatMessage) => void) | undefined) ??
    (() => {});
  const clearChat = (store.clearChat as (() => void) | undefined) ?? (() => {});

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const context = useMemo(() => {
    const recent = chatHistory
      .slice(-6)
      .map((entry) => `${entry.role ?? "assistant"}: ${getMessageText(entry)}`)
      .join("\n");
    return `Route: ${pathname}\n${recent || "No prior conversation."}`;
  }, [chatHistory, pathname]);

  async function sendMessage(nextMessage?: string) {
    const text = (nextMessage ?? message).trim();
    if (!text || loading) return;

    const userMessage: ChatMessage = {
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };
    addChatMessage(userMessage);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, context }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      const reply = response.ok
        ? data.reply ?? "I am here to help with RoadWatch."
        : data.error ?? "I could not generate a response right now.";

      addChatMessage({
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-reply`,
        role: "assistant",
        content: reply,
        timestamp: Date.now(),
      });
    } catch (error) {
      addChatMessage({
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-error`,
        role: "assistant",
        content: "The chatbot is temporarily unavailable. Please try again shortly.",
        timestamp: Date.now(),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={toggleChat}
        aria-label={isChatOpen ? "Close chatbot" : "Open chatbot"}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.97 }}
        className="group fixed bottom-5 right-5 z-[70] inline-flex h-14 w-14 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/15 text-cyan-100 shadow-2xl shadow-cyan-950/40 backdrop-blur-xl transition focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-cyan-400/20" />
        <MessageCircleMore className="relative h-6 w-6" />
      </motion.button>

      <AnimatePresence>
        {isChatOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            className="fixed bottom-20 right-4 z-[70] w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-3xl border border-white/10 bg-slate-950/95 shadow-2xl shadow-slate-950/50 backdrop-blur-xl sm:right-5"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-200">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-white">RoadWatch Assistant</p>
                  <p className="text-xs text-slate-400">Ask about roads, budgets, complaints, SOS</p>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleChat}
                className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                aria-label="Close chatbot panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <button
                type="button"
                onClick={clearChat}
                className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear chat
              </button>
              <p className="text-xs text-slate-500">{chatHistory.length} messages</p>
            </div>

            <div className="max-h-[55vh] space-y-3 overflow-y-auto px-4 py-4">
              {chatHistory.length ? (
                chatHistory.map((entry, index) => {
                  const isUser = (entry.role ?? "assistant") === "user";
                  return (
                    <div
                      key={entry.id ?? `${index}-${entry.role ?? "assistant"}`}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                          isUser
                            ? "border border-cyan-400/20 bg-cyan-400/10 text-cyan-50"
                            : "border border-white/10 bg-white/5 text-slate-100"
                        }`}
                      >
                        {getMessageText(entry)}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-slate-400">
                  Start a conversation with a quick question or type your own.
                </div>
              )}

              {loading ? (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                    <span className="flex h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                    <span className="flex h-2 w-2 animate-pulse rounded-full bg-cyan-300 delay-150" />
                    <span className="flex h-2 w-2 animate-pulse rounded-full bg-cyan-300 delay-300" />
                    Thinking...
                  </div>
                </div>
              ) : null}
            </div>

            <div className="border-t border-white/10 p-4">
              <div className="mb-3 flex flex-wrap gap-2">
                {quickQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => sendMessage(question)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-cyan-200" />
                    {question}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void sendMessage();
                }}
                className="flex items-end gap-2"
              >
                <label className="sr-only" htmlFor="roadwatch-chat-input">
                  Type your message
                </label>
                <textarea
                  id="roadwatch-chat-input"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={2}
                  placeholder="Ask RoadWatch anything..."
                  className="glass-input min-h-14 flex-1 resize-none px-4 py-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  className="inline-flex h-14 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/15 px-4 text-cyan-100 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}