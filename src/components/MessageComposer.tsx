import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, SendHorizontal, Square, X } from "lucide-react";
import { ASSISTANT_MODES, MODE_LABELS } from "../data/modes";
import { AssistantMode } from "../types/chat";

interface MessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  activeMode: AssistantMode;
  onClearMode: () => void;
  focusTrigger: number;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  0: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function MessageComposer({
  value,
  onChange,
  onSend,
  onStop,
  isStreaming,
  activeMode,
  onClearMode,
  focusTrigger,
}: MessageComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const speechSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  useEffect(() => {
    if (focusTrigger > 0) {
      textareaRef.current?.focus();
    }
  }, [focusTrigger]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleVoiceInput = () => {
    setVoiceNotice(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceNotice("Brauzeringiz ovozli kiritishni qo‘llab-quvvatlamaydi.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = "uz-UZ";
      recognition.interimResults = true;
      recognition.continuous = false;

      const baseText = value.trim() ? `${value.trim()} ` : "";

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        onChange(`${baseText}${transcript}`);
      };

      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNotice("Ovozni aniqlashda xatolik yuz berdi yoki mikrofon ruxsati berilmadi.");
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice("Ovozli kiritishni ishga tushirib bo‘lmadi.");
    }
  };

  const modeConfig = ASSISTANT_MODES.find((m) => m.id === activeMode);
  const placeholder =
    modeConfig?.placeholder || "Savolingizni yozing...";

  const canSend = value.trim().length > 0 && !isStreaming;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        if (isListening) {
          recognitionRef.current?.stop();
          setIsListening(false);
        }
        onSend();
      }
    }
  };

  return (
    <div className="border-t border-white/[0.06] bg-[#060812]/90 px-4 pt-3 pb-4 backdrop-blur-md sm:px-6 sm:pb-5">
      <div className="mx-auto w-full max-w-3xl">
        {(activeMode !== "general" || isListening || voiceNotice) && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-3 text-xs">
              {activeMode !== "general" && (
                <div className="inline-flex items-center gap-1.5 text-slate-300">
                  <span className="font-medium text-cyan-300">
                    Rejim:
                  </span>
                  <span className="font-semibold text-white">
                    {MODE_LABELS[activeMode]}
                  </span>
                </div>
              )}
              {isListening && (
                <span className="inline-flex items-center gap-1.5 font-medium text-cyan-300">
                  <Mic className="h-3.5 w-3.5 animate-pulse" />
                  <span>Tinglanmoqda...</span>
                </span>
              )}
              {voiceNotice && !isListening && (
                <span className="text-amber-300">{voiceNotice}</span>
              )}
            </div>

            {activeMode !== "general" && (
              <button
                type="button"
                onClick={onClearMode}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-lg px-2 py-0.5 text-xs text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                <span>Oddiy rejim</span>
              </button>
            )}
          </div>
        )}

        <div className="relative flex items-end gap-2 rounded-2xl border border-white/10 bg-[#0C1224] p-2 shadow-xl shadow-black/45 transition-colors focus-within:border-cyan-400/55">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Xabar matni"
            className="max-h-[180px] min-h-[44px] flex-1 resize-none bg-transparent px-2.5 py-2.5 text-[15px] leading-relaxed text-white placeholder:text-slate-500 focus:outline-none"
          />

          <button
            type="button"
            onClick={toggleVoiceInput}
            title={
              speechSupported
                ? isListening
                  ? "Ovozli kiritishni to‘xtatish"
                  : "Ovozli kiritish (O‘zbekcha)"
                : "Ovozli kiritish brauzerda qo‘llab-quvvatlanmaydi"
            }
            aria-label={
              isListening
                ? "Ovozli kiritishni to‘xtatish"
                : "Ovozli kiritish"
            }
            className={`inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400 ${
              isListening
                ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-200"
                : speechSupported
                ? "border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-cyan-400/40 hover:bg-white/[0.07] hover:text-white"
                : "border-white/[0.05] bg-white/[0.02] text-slate-500 hover:text-slate-300"
            }`}
          >
            {isListening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Javobni to‘xtatish"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-rose-600/90 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-rose-400 whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span className="hidden sm:inline">To‘xtatish</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (isListening) {
                  recognitionRef.current?.stop();
                  setIsListening(false);
                }
                onSend();
              }}
              disabled={!canSend}
              aria-label="Xabarni yuborish"
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap ${
                canSend
                  ? "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-white shadow-md shadow-cyan-950/60 hover:from-violet-500 hover:via-blue-500 hover:to-cyan-400 active:scale-[0.98]"
                  : "cursor-not-allowed bg-white/[0.05] text-slate-500"
              }`}
            >
              <span className="hidden sm:inline">Yuborish</span>
              <SendHorizontal className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="mt-2 text-center text-xs text-slate-500">
          Yuborish uchun Enter bosing · Yangi qator uchun Shift + Enter
        </p>
      </div>
    </div>
  );
}
