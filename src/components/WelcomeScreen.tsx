import { motion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  GraduationCap,
  Languages,
  Lightbulb,
  Palette,
  Terminal,
} from "lucide-react";
import { ASSISTANT_MODES } from "../data/modes";
import { AssistantMode, PlatformSection } from "../types/chat";
import { BrandMark } from "./BrandMark";

interface WelcomeScreenProps {
  selectedMode: AssistantMode;
  onSelectMode: (mode: AssistantMode) => void;
  onSelectPrompt: (prompt: string, mode: AssistantMode) => void;
  onNavigateSection: (section: PlatformSection) => void;
}

const MODE_ICONS = {
  learning: BookOpen,
  coding: Code2,
  translation: Languages,
  creative: Lightbulb,
};

const MODE_ACCENTS = {
  learning: "from-violet-500/25 to-blue-500/15 text-violet-300",
  coding: "from-cyan-500/25 to-blue-500/15 text-cyan-300",
  translation: "from-blue-500/25 to-indigo-500/15 text-blue-300",
  creative: "from-fuchsia-500/25 to-cyan-500/15 text-fuchsia-300",
};

export function WelcomeScreen({
  selectedMode,
  onSelectMode,
  onSelectPrompt,
  onNavigateSection,
}: WelcomeScreenProps) {
  const activeModeConfig = ASSISTANT_MODES.find((m) => m.id === selectedMode);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6 lg:py-10">
      <div className="w-full max-w-3xl">
        {/* Hero Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <div className="relative mx-auto mb-5 inline-flex">
            <div
              className="pointer-events-none absolute -inset-8 rounded-full bg-gradient-to-tr from-violet-600/30 via-blue-500/25 to-cyan-400/30 blur-2xl"
              aria-hidden="true"
            />
            <BrandMark size="lg" className="relative" />
          </div>

          <h1
            className="mx-auto max-w-2xl bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-4xl sm:leading-[1.2]"
            style={{ textWrap: "balance" }}
          >
            Salom, do‘stim! Men OLAM AI — sening aqlli yordamchingman.
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Savol bering, dasturlashni o‘rganing, kod tahlil qiling yoki Ijodiy studiyada yangi g‘oyalar yarating.
          </p>

          {/* Quick Platform Module Shortcuts */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateSection("programming-school")}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/20 whitespace-nowrap"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Dasturlash maktabi</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection("code-helper")}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3.5 py-2 text-xs font-semibold text-blue-200 transition-colors hover:border-blue-400/50 hover:bg-blue-500/20 whitespace-nowrap"
            >
              <Terminal className="h-4 w-4" />
              <span>AI Kod Yordamchisi</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection("creative-studio")}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-violet-500/25 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-200 transition-colors hover:border-violet-400/50 hover:bg-violet-500/20 whitespace-nowrap"
            >
              <Palette className="h-4 w-4" />
              <span>Ijodiy studiya</span>
            </button>
          </div>
        </motion.div>

        {/* 4 Category Mode Cards */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {ASSISTANT_MODES.map((mode) => {
            const Icon = MODE_ICONS[mode.id];
            const isSelected = selectedMode === mode.id;

            return (
              <button
                key={mode.id}
                type="button"
                onClick={() =>
                  onSelectMode(isSelected ? "general" : mode.id)
                }
                aria-pressed={isSelected}
                className={`group flex min-h-[82px] items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                  isSelected
                    ? "border-cyan-400/60 bg-gradient-to-br from-violet-600/20 via-blue-600/15 to-cyan-500/20 shadow-lg shadow-cyan-950/35"
                    : "border-white/[0.08] bg-[#0B1020]/90 hover:border-cyan-400/35 hover:bg-[#111830]"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${MODE_ACCENTS[mode.id]} ring-1 ring-white/10 transition-transform duration-150 group-hover:scale-105`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {mode.title}
                    </span>
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                        isSelected
                          ? "translate-x-0.5 -translate-y-0.5 text-cyan-300"
                          : "text-slate-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-300"
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {mode.shortDescription}
                  </p>
                </div>
              </button>
            );
          })}
        </motion.div>

        {/* Contextual Starter Prompts */}
        <motion.div
          key={selectedMode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5"
        >
          <p className="mb-2.5 text-xs font-medium text-slate-400">
            {activeModeConfig
              ? `${activeModeConfig.title} bo‘yicha tezkor savollar:`
              : "Tezkor boshlash uchun namuna savollar:"}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(
              activeModeConfig?.starterPrompts ?? [
                "Sun’iy intellekt qanday ishlashini sodda qilib tushuntirib ber",
                "Python’da birinchi o‘yin yoki kalkulyatorni qanday yozsa bo‘ladi?",
                "Samarali o‘qish va kunni rejalashtirish uchun 5 ta zamonaviy usul",
              ]
            ).map((prompt, index) => {
              const targetMode = activeModeConfig?.id ?? "general";
              return (
                <button
                  key={`${targetMode}-${index}`}
                  type="button"
                  onClick={() => onSelectPrompt(prompt, targetMode)}
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5 text-left text-xs leading-snug text-slate-300 transition-colors duration-150 hover:border-cyan-400/35 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <span className="line-clamp-2">{prompt}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
