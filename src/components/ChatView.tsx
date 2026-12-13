import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, RefreshCw, RotateCcw, User } from "lucide-react";
import { ChatMessage } from "../types/chat";
import { BrandMark } from "./BrandMark";
import { MarkdownMessage } from "./MarkdownMessage";

interface ChatViewProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  onRegenerate: () => void;
  onRetry: () => void;
}

function formatMessageTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function CopyResponseButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard permission is unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-emerald-300">Nusxalandi</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>Nusxalash</span>
        </>
      )}
    </button>
  );
}

export function ChatView({
  messages,
  isStreaming,
  onRegenerate,
  onRetry,
}: ChatViewProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const lastAssistantIndex = [...messages]
    .reverse()
    .findIndex((m) => m.role === "assistant");
  const actualLastAssistantIndex =
    lastAssistantIndex === -1 ? -1 : messages.length - 1 - lastAssistantIndex;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        {messages.map((message, idx) => {
          const isUser = message.role === "user";
          const isLastAssistant = idx === actualLastAssistantIndex;
          const isCurrentlyStreamingThis = isStreaming && isLastAssistant;

          return (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`flex w-full gap-3 ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              {!isUser && (
                <div className="mt-1 hidden shrink-0 sm:block">
                  <BrandMark size="sm" animated={isCurrentlyStreamingThis} />
                </div>
              )}

              <div
                className={`flex max-w-[92%] flex-col sm:max-w-[85%] ${
                  isUser ? "items-end" : "items-start w-full"
                }`}
              >
                {isUser ? (
                  <div className="rounded-2xl rounded-tr-sm bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-600 px-4 py-3 text-[15px] leading-relaxed text-white shadow-md shadow-cyan-950/35">
                    <p className="whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  </div>
                ) : (
                  <div
                    className={`w-full rounded-2xl rounded-tl-sm border px-4 py-3.5 sm:px-5 sm:py-4 ${
                      message.isError
                        ? "border-rose-500/35 bg-rose-950/25 text-rose-200"
                        : "border-white/[0.08] bg-[#0B1021]/95 text-slate-100"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="sm:hidden">
                          <BrandMark size="sm" animated={isCurrentlyStreamingThis} />
                        </span>
                        <span className="text-xs font-semibold text-cyan-200">
                          OLAM AI
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {formatMessageTime(message.createdAt)}
                      </span>
                    </div>

                    {message.isError ? (
                      <div className="space-y-3 text-sm leading-relaxed">
                        <p>{message.content}</p>
                        <button
                          type="button"
                          onClick={onRetry}
                          disabled={isStreaming}
                          className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-rose-600/80 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-50 whitespace-nowrap"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Qayta urinish</span>
                        </button>
                      </div>
                    ) : message.content ? (
                      <MarkdownMessage content={message.content} />
                    ) : (
                      <div className="flex items-center gap-3 py-1.5 text-sm text-cyan-200/90">
                        <span className="inline-flex gap-1.5" aria-hidden="true">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.24s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.12s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400" />
                        </span>
                        <span>OLAM AI fikrlamoqda...</span>
                      </div>
                    )}

                    {!message.isError &&
                      message.content &&
                      !isCurrentlyStreamingThis && (
                        <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-white/[0.06] pt-2.5">
                          <CopyResponseButton text={message.content} />
                          {isLastAssistant && (
                            <button
                              type="button"
                              onClick={onRegenerate}
                              disabled={isStreaming}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-100 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              <span>Qayta yaratish</span>
                            </button>
                          )}
                        </div>
                      )}
                  </div>
                )}

                {isUser && (
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                    <span>Siz</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatMessageTime(message.createdAt)}</span>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="mt-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-300 sm:flex">
                  <User className="h-4 w-4" />
                </div>
              )}
            </motion.div>
          );
        })}
        <div ref={bottomRef} className="h-2" />
      </div>
    </div>
  );
}
