import { useRef, useState } from "react";
import {
  Bug,
  Check,
  Code2,
  Copy,
  FileCode2,
  ListTree,
  Loader2,
  MessageSquarePlus,
  Sparkles,
  Square,
  Wand2,
} from "lucide-react";
import { CodeHelperAction } from "../types/chat";
import { streamSseEndpoint } from "../utils/streamApi";
import { MarkdownMessage } from "./MarkdownMessage";

interface CodeHelperViewProps {
  onRecordUsage: (actionLabel: string, xpReward: number) => void;
  onContinueInChat: (prompt: string) => void;
}

const LANGUAGES = [
  "Python",
  "JavaScript",
  "TypeScript",
  "HTML/CSS",
  "C++",
  "Java",
  "SQL",
];

const ACTIONS: Array<{
  id: CodeHelperAction;
  label: string;
  description: string;
  icon: typeof Code2;
}> = [
  {
    id: "write",
    label: "Kod yozish",
    description: "Vazifa tavsifi asosida toza va ishlaydigan kod yarating.",
    icon: Code2,
  },
  {
    id: "explain",
    label: "Qator-ba-qator tushuntirish",
    description: "Har bir kod qatori nima qilishini sodda o‘zbek tilida tushuning.",
    icon: ListTree,
  },
  {
    id: "debug",
    label: "Xatolarni topish",
    description: "Koddagi sintaktik va mantiqiy xatolarni aniqlab tuzating.",
    icon: Bug,
  },
  {
    id: "improve",
    label: "Takomillashtirish",
    description: "Kodni tezroq, xavfsizroq va zamonaviy uslubda optimallashtiring.",
    icon: Wand2,
  },
];

const SAMPLE_SNIPPETS: Record<string, { prompt: string; code: string }> = {
  Python: {
    prompt: "Ro‘yxatdagi eng katta sonni topish funksiyasini tekshirib ber",
    code: `def eng_katta(sonlar):\n    maks = 0\n    for s in sonlar:\n        if s > maks:\n            maks = s\n    return maks\n\nprint(eng_katta([-5, -2, -10]))`,
  },
  JavaScript: {
    prompt: "Foydalanuvchilarni yoshi bo‘yicha saralash kodini tushuntir va yaxshila",
    code: `function faolFoydalanuvchilar(users) {\n  let natija = [];\n  for (var i = 0; i < users.length; i++) {\n    if (users[i].active == true && users[i].age >= 18) {\n      natija.push(users[i].name);\n    }\n  }\n  return natija;\n}`,
  },
  TypeScript: {
    prompt: "Xavfsiz API javobini qayta ishlash funksiyasini yoz",
    code: `interface Mahsulot {\n  id: number;\n  nomi: string;\n  narx: number;\n}\n\nfunction jamiNarx(items: Mahsulot[]) {\n  return items.reduce((sum, item) => sum + item.narx, 0);\n}`,
  },
  "HTML/CSS": {
    prompt: "Zamonaviy karta komponenti uchun responsiv CSS yoz",
    code: `<div class="card">\n  <h3>OLAM AI Kursi</h3>\n  <p>Sun’iy intellekt asoslari</p>\n</div>`,
  },
};

export function CodeHelperView({
  onRecordUsage,
  onContinueInChat,
}: CodeHelperViewProps) {
  const [action, setAction] = useState<CodeHelperAction>("debug");
  const [language, setLanguage] = useState("Python");
  const [prompt, setPrompt] = useState("");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const handleLoadSample = () => {
    const sample = SAMPLE_SNIPPETS[language] ?? SAMPLE_SNIPPETS.Python;
    setPrompt(sample.prompt);
    setCode(sample.code);
  };

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleRun = async () => {
    if (!code.trim() && !prompt.trim()) {
      setError("Iltimos, vazifa tavsifini yoki kodni kiriting.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsStreaming(true);
    setOutput("");
    setError(null);

    try {
      await streamSseEndpoint(
        "/api/code-helper",
        { action, language, code, prompt },
        controller.signal,
        {
          onChunk: (text) => setOutput((prev) => prev + text),
          onError: (msg) => setError(msg),
          onDone: () => {
            const actionLabel =
              ACTIONS.find((a) => a.id === action)?.label ?? "Kod tahlili";
            onRecordUsage(`${language}: ${actionLabel}`, 20);
          },
        }
      );
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setError("Server bilan aloqa o‘rnatishda xatolik yuz berdi.");
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsStreaming(false);
    }
  };

  const handleCopyOutput = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const activeActionInfo = ACTIONS.find((a) => a.id === action) ?? ACTIONS[0];

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white sm:text-2xl">
              AI Kod Yordamchisi
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Kod yozing, har bir qatorini tushuning, xatolarni toping va sifatini oshiring.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-400/40 hover:bg-white/[0.08] whitespace-nowrap"
          >
            <FileCode2 className="h-4 w-4" />
            <span>Namuna kod yuklash</span>
          </button>
        </div>

        {/* 4 Action Modes */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIONS.map((item) => {
            const Icon = item.icon;
            const isSelected = item.id === action;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAction(item.id)}
                className={`flex flex-col rounded-2xl border p-4 text-left transition-all duration-150 ${
                  isSelected
                    ? "border-cyan-400/60 bg-gradient-to-br from-violet-600/20 via-blue-600/15 to-cyan-500/20 shadow-lg shadow-cyan-950/30"
                    : "border-white/[0.08] bg-[#0B1021]/90 hover:border-cyan-400/35 hover:bg-[#101730]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isSelected
                        ? "bg-cyan-500/25 text-cyan-200"
                        : "bg-white/[0.06] text-slate-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold text-white">
                    {item.label}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* 2-Column Workbench */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Input Panel */}
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label
                htmlFor="code-lang-select"
                className="text-xs font-semibold text-slate-300"
              >
                Dasturlash tili
              </label>
              <select
                id="code-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="min-h-[38px] rounded-xl border border-white/10 bg-[#060812] px-3 py-1.5 text-sm font-medium text-white focus:border-cyan-400/60 focus:outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="code-helper-prompt"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Vazifa yoki savol tavsifi
              </label>
              <textarea
                id="code-helper-prompt"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  action === "write"
                    ? "Masalan: Foydalanuvchi parolini tekshiruvchi funksiya yozib ber..."
                    : "Ixtiyoriy izoh yoki nimaga e’tibor berish kerakligini yozing..."
                }
                className="w-full rounded-xl border border-white/10 bg-[#060812] p-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="code-helper-editor"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Kod maydoni {action === "write" ? "(ixtiyoriy)" : ""}
              </label>
              <textarea
                id="code-helper-editor"
                rows={10}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                placeholder={`Bu yerga ${language} kodingizni joylang...`}
                className="w-full rounded-xl border border-white/10 bg-[#060812] p-3.5 font-mono text-[13px] leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500">
                Tanlangan: {activeActionInfo.label}
              </span>

              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-500 whitespace-nowrap"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>To‘xtatish</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRun}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-md transition-all hover:from-violet-500 hover:via-blue-500 hover:to-cyan-400 whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{activeActionInfo.label}</span>
                </button>
              )}
            </div>
          </div>

          {/* Output Panel */}
          <div className="flex min-h-[420px] flex-col rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-5 lg:col-span-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white">
                  AI Tahlil Natijasi
                </span>
                {isStreaming && (
                  <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
                )}
              </div>

              {output && !isStreaming && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyOutput}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
                  >
                    {copiedOutput ? (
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
                  <button
                    type="button"
                    onClick={() =>
                      onContinueInChat(
                        `Quyidagi ${language} kodi bo‘yicha savolim bor:\n\n${output.slice(0, 1200)}`
                      )
                    }
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    <span>Suhbatda davom ettirish</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              {error ? (
                <div className="rounded-xl border border-rose-500/35 bg-rose-950/25 p-4 text-sm text-rose-200">
                  {error}
                </div>
              ) : output ? (
                <MarkdownMessage content={output} />
              ) : isStreaming ? (
                <div className="flex items-center gap-3 py-8 text-sm text-cyan-200">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Kod tahlil qilinmoqda...</span>
                </div>
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-cyan-300">
                    <Code2 className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-200">
                    Natija bu yerda ko‘rinadi
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                    Chap tomondan kerakli amalni tanlang, kod yoki vazifa kiriting va tugmani bosing.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
