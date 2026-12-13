import { useRef, useState } from "react";
import {
  ArrowLeftRight,
  BookOpenCheck,
  Check,
  Copy,
  Feather,
  Languages,
  Lightbulb,
  Loader2,
  Sparkles,
  Square,
} from "lucide-react";
import { CreativeTool, StudioCreation } from "../types/chat";
import { streamSseEndpoint } from "../utils/streamApi";
import { MarkdownMessage } from "./MarkdownMessage";

interface CreativeStudioViewProps {
  creations: StudioCreation[];
  onSaveCreation: (creation: StudioCreation) => void;
}

const STUDIO_TOOLS: Array<{
  id: CreativeTool;
  title: string;
  description: string;
  placeholder: string;
  icon: typeof Lightbulb;
  samples: string[];
}> = [
  {
    id: "ideas",
    title: "G‘oyalar generatori",
    description: "Startap, video, Telegram kanal yoki loyiha uchun yangi g‘oyalar.",
    placeholder: "Qanday mavzuda yangi g‘oyalar kerak? Masalan: Talabalar uchun foydali mobil ilova...",
    icon: Lightbulb,
    samples: [
      "O‘zbekistonda ta’lim sohasini rivojlantiruvchi 5 ta sun’iy intellekt startapi",
      "YouTube va Reels uchun IT haqidagi qiziqarli 7 ta video mavzusi",
    ],
  },
  {
    id: "story",
    title: "Hikoya va matn yozish",
    description: "Qiziqarli hikoyalar, insholar, tabriklar va ijodiy ssenariylar.",
    placeholder: "Hikoya yoki matn mavzusini yozing. Masalan: Kelajak Toshkentida bir kun...",
    icon: Feather,
    samples: [
      "Kosmosga uchgan o‘zbekistonlik yosh dasturchi haqida qisqa ilmiy-fantastik hikoya",
      "O‘qituvchilar kuni munosabati bilan samimiy va ta’sirli tabrik matni",
    ],
  },
  {
    id: "translate",
    title: "Tarjimon",
    description: "Matnlarni ma’no va uslubni saqlagan holda tillararo tarjima qilish.",
    placeholder: "Tarjima qilinadigan matnni shu yerga kiriting...",
    icon: Languages,
    samples: [
      "Success is not final, failure is not fatal: it is the courage to continue that counts.",
      "Assalomu alaykum! Hamkorligingiz va qo‘llab-quvvatlashingiz uchun samimiy minnatdorchilik bildiramiz.",
    ],
  },
  {
    id: "homework",
    title: "Maktab vazifalari",
    description: "Matematika, fizika, tarix va boshqa fanlardan tushunarli yordam.",
    placeholder: "Maktab yoki uy vazifasi shartini yozing...",
    icon: BookOpenCheck,
    samples: [
      "Kvadrat tenglama nima va x² - 5x + 6 = 0 tenglamasini bosqichma-bosqich yechib ber",
      "Fotosintez jarayoni qanday kechishini 7-sinf o‘quvchisi tushunadigan qilib tushuntir",
    ],
  },
];

const LANGUAGES_LIST = [
  "Avtomatik aniqlash",
  "O‘zbek tili",
  "Ingliz tili",
  "Rus tili",
  "Turk tili",
  "Nemis tili",
  "Arab tili",
];

export function CreativeStudioView({
  creations,
  onSaveCreation,
}: CreativeStudioViewProps) {
  const [activeTool, setActiveTool] = useState<CreativeTool>("ideas");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [copied, setCopied] = useState(false);

  // Tool options
  const [ideaCategory, setIdeaCategory] = useState("Startap va texnologiya");
  const [ideaAudience, setIdeaAudience] = useState("Yoshlar va talabalar");
  const [storyGenre, setStoryGenre] = useState("Ilhomlantiruvchi");
  const [storyLength, setStoryLength] = useState("O‘rtacha");
  const [sourceLang, setSourceLang] = useState("Avtomatik aniqlash");
  const [targetLang, setTargetLang] = useState("O‘zbek tili");
  const [translateTone, setTranslateTone] = useState("Tabiiy va ravon");
  const [subject, setSubject] = useState("Matematika");
  const [grade, setGrade] = useState("8-9-sinf");

  const abortRef = useRef<AbortController | null>(null);
  const toolConfig = STUDIO_TOOLS.find((t) => t.id === activeTool) ?? STUDIO_TOOLS[0];

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleGenerate = async (overrideInput?: string) => {
    const promptText = (overrideInput ?? input).trim();
    if (!promptText) {
      setError("Iltimos, avval matn yoki topshiriq kiriting.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsStreaming(true);
    setOutput("");
    setError(null);

    const options: Record<string, string> =
      activeTool === "ideas"
        ? { category: ideaCategory, audience: ideaAudience }
        : activeTool === "story"
        ? { genre: storyGenre, length: storyLength }
        : activeTool === "translate"
        ? { sourceLang, targetLang, tone: translateTone }
        : { subject, grade };

    let accumulated = "";

    try {
      await streamSseEndpoint(
        "/api/creative",
        { tool: activeTool, input: promptText, options },
        controller.signal,
        {
          onChunk: (text) => {
            accumulated += text;
            setOutput(accumulated);
          },
          onError: (msg) => setError(msg),
          onDone: () => {
            if (accumulated.trim()) {
              onSaveCreation({
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                tool: activeTool,
                prompt: promptText,
                output: accumulated,
                createdAt: Date.now(),
              });
            }
          },
        }
      );
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setError("Server bilan aloqada xatolik yuz berdi.");
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsStreaming(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard issue
    }
  };

  const swapLanguages = () => {
    if (sourceLang === "Avtomatik aniqlash") return;
    const prevSource = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(prevSource);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">
            Ijodiy studiya
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            G‘oyalar yarating, hikoyalar yozing, tillarni tarjima qiling va maktab vazifalarini oson yeching.
          </p>
        </div>

        {/* 4 Tool Tabs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_TOOLS.map((tool) => {
            const Icon = tool.icon;
            const isSelected = tool.id === activeTool;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setActiveTool(tool.id);
                  setError(null);
                }}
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
                        ? "bg-violet-500/25 text-cyan-200"
                        : "bg-white/[0.06] text-slate-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold text-white">
                    {tool.title}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {tool.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls & Prompt */}
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-5 lg:col-span-5">
            {activeTool === "ideas" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Yo‘nalish
                  </label>
                  <select
                    value={ideaCategory}
                    onChange={(e) => setIdeaCategory(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-3 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  >
                    <option>Startap va texnologiya</option>
                    <option>Kontent va ijtimoiy tarmoq</option>
                    <option>Ta’lim va maktab loyihasi</option>
                    <option>Biznes va marketing</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Auditoriya
                  </label>
                  <select
                    value={ideaAudience}
                    onChange={(e) => setIdeaAudience(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-3 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  >
                    <option>Yoshlar va talabalar</option>
                    <option>Maktab o‘quvchilari</option>
                    <option>Dasturchilar</option>
                    <option>Keng omma</option>
                  </select>
                </div>
              </div>
            )}

            {activeTool === "story" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Janr
                  </label>
                  <select
                    value={storyGenre}
                    onChange={(e) => setStoryGenre(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-3 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  >
                    <option>Ilhomlantiruvchi</option>
                    <option>Ilmiy-fantastik</option>
                    <option>Sarguzasht</option>
                    <option>Rasmiy / Tabrik</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Hajmi
                  </label>
                  <select
                    value={storyLength}
                    onChange={(e) => setStoryLength(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-3 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  >
                    <option>Qisqa</option>
                    <option>O‘rtacha</option>
                    <option>Batafsil</option>
                  </select>
                </div>
              </div>
            )}

            {activeTool === "translate" && (
              <div className="space-y-3">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-medium text-slate-400">
                      Qaysi tildan
                    </label>
                    <select
                      value={sourceLang}
                      onChange={(e) => setSourceLang(e.target.value)}
                      className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-2.5 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                    >
                      {LANGUAGES_LIST.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={swapLanguages}
                    disabled={sourceLang === "Avtomatik aniqlash"}
                    aria-label="Tillarni almashtirish"
                    className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] disabled:opacity-40"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </button>
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-medium text-slate-400">
                      Qaysi tilga
                    </label>
                    <select
                      value={targetLang}
                      onChange={(e) => setTargetLang(e.target.value)}
                      className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-2.5 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                    >
                      {LANGUAGES_LIST.filter(
                        (l) => l !== "Avtomatik aniqlash"
                      ).map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Tarjima uslubi
                  </label>
                  <select
                    value={translateTone}
                    onChange={(e) => setTranslateTone(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-3 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  >
                    <option>Tabiiy va ravon</option>
                    <option>Rasmiy / ish yuritish</option>
                    <option>Badiiy / adabiy</option>
                    <option>Texnik / ilmiy</option>
                  </select>
                </div>
              </div>
            )}

            {activeTool === "homework" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Fan
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-3 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  >
                    <option>Matematika</option>
                    <option>Fizika</option>
                    <option>Informatika</option>
                    <option>Tarix</option>
                    <option>Biologiya</option>
                    <option>Adabiyot</option>
                    <option>Kimyo</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Sinf / daraja
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-white/10 bg-[#060812] px-3 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  >
                    <option>5-7-sinf</option>
                    <option>8-9-sinf</option>
                    <option>10-11-sinf</option>
                    <option>Litsey / Talaba</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="creative-input"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                So‘rov matni
              </label>
              <textarea
                id="creative-input"
                rows={6}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={toolConfig.placeholder}
                className="w-full rounded-xl border border-white/10 bg-[#060812] p-3.5 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-medium text-slate-400">
                Tezkor namunalar:
              </p>
              <div className="space-y-1.5">
                {toolConfig.samples.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInput(sample);
                      void handleGenerate(sample);
                    }}
                    className="w-full rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-left text-xs text-slate-300 transition-colors hover:border-cyan-400/35 hover:bg-white/[0.05] hover:text-white"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-1">
              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-500"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>To‘xtatish</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-md transition-all hover:from-violet-500 hover:via-blue-500 hover:to-cyan-400"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Yaratish</span>
                </button>
              )}
            </div>
          </div>

          {/* Output Panel */}
          <div className="flex min-h-[420px] flex-col rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-5 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white">
                  {toolConfig.title} natijasi
                </span>
                {isStreaming && (
                  <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
                )}
              </div>
              {output && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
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
                  <span>Ijodiy natija tayyorlanmoqda...</span>
                </div>
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-violet-300">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-200">
                    Ilhom va natijalar shu yerda paydo bo‘ladi
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                    So‘rovingizni kiriting yoki chap tarafdagi tayyor namunalardan birini tanlang.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Creations History */}
        {creations.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-200">
              Oxirgi studiya ishlari
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {creations.slice(0, 4).map((item) => {
                const label =
                  STUDIO_TOOLS.find((t) => t.id === item.tool)?.title ?? "Ijod";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTool(item.tool);
                      setInput(item.prompt);
                      setOutput(item.output);
                    }}
                    className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/85 p-4 text-left transition-colors hover:border-cyan-400/35 hover:bg-white/[0.04]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
                      <span className="font-semibold text-cyan-300">{label}</span>
                      <span>
                        {new Date(item.createdAt).toLocaleTimeString("uz-UZ", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-sm font-medium text-white">
                      {item.prompt}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {item.output}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
