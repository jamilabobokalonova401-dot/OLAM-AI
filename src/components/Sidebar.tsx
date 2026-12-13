import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  MessageSquareText,
  Palette,
  Pencil,
  Plus,
  Search,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { getUserRankLabel } from "../data/achievements";
import { ChatSession, PlatformProgress, PlatformSection } from "../types/chat";
import { BrandMark } from "./BrandMark";

interface SidebarProps {
  activeSection: PlatformSection;
  onSelectSection: (section: PlatformSection) => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  progress: PlatformProgress;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  onRequestClearHistory: () => void;
}

const NAV_ITEMS: Array<{
  id: PlatformSection;
  label: string;
  icon: typeof MessageSquareText;
}> = [
  { id: "ai-assistant", label: "AI Yordamchi", icon: MessageSquareText },
  { id: "programming-school", label: "Dasturlash maktabi", icon: GraduationCap },
  { id: "code-helper", label: "AI Kod Yordamchisi", icon: Terminal },
  { id: "creative-studio", label: "Ijodiy studiya", icon: Palette },
  { id: "dashboard", label: "Kabinet va natijalar", icon: LayoutDashboard },
];

function getDateGroupLabel(timestamp: number): "Bugun" | "Kecha" | "Oldingi" {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;

  if (timestamp >= startOfToday) return "Bugun";
  if (timestamp >= startOfYesterday) return "Kecha";
  return "Oldingi";
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  sessions,
  activeSessionId,
  progress,
  mobileOpen,
  onCloseMobile,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  onRenameSession,
  onRequestClearHistory,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [sessions, searchQuery]);

  const grouped = useMemo(() => {
    const groups: Record<"Bugun" | "Kecha" | "Oldingi", ChatSession[]> = {
      Bugun: [],
      Kecha: [],
      Oldingi: [],
    };
    for (const session of filteredSessions) {
      groups[getDateGroupLabel(session.updatedAt)].push(session);
    }
    return groups;
  }, [filteredSessions]);

  const startRename = (session: ChatSession) => {
    setEditingId(session.id);
    setEditingTitle(session.title);
  };

  const commitRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameSession(id, trimmed);
    }
    setEditingId(null);
  };

  const rankLabel = getUserRankLabel(progress.xp);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#090D1C] text-slate-100">
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5">
        <button
          type="button"
          onClick={() => {
            onSelectSection("ai-assistant");
            onNewChat();
            onCloseMobile();
          }}
          className="flex items-center gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          <BrandMark size="md" />
          <div className="min-w-0">
            <span className="block bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-base font-bold tracking-tight text-transparent whitespace-nowrap">
              OLAM AI
            </span>
            <span className="block text-[11px] font-medium text-slate-400 whitespace-nowrap">
              Ta’lim platformasi
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Yon panelni yopish"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Platform Sections Navigation */}
      <nav aria-label="Platforma bo‘limlari" className="border-b border-white/[0.07] p-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSection(item.id);
                    onCloseMobile();
                  }}
                  className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    isActive
                      ? "bg-gradient-to-r from-violet-600/25 via-blue-600/20 to-cyan-500/20 text-white ring-1 ring-cyan-400/35"
                      : "text-slate-300 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-cyan-300" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* New Chat & Search */}
      <div className="p-3 pb-2">
        <button
          type="button"
          onClick={() => {
            onSelectSection("ai-assistant");
            onNewChat();
            onCloseMobile();
          }}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-950/40 transition-all duration-150 hover:from-violet-500 hover:via-blue-500 hover:to-cyan-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Yangi suhbat</span>
        </button>

        <div className="relative mt-2.5">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Suhbatlardan qidirish..."
            aria-label="Suhbatlardan qidirish"
            className="min-h-[38px] w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pr-8 pl-8.5 text-xs text-slate-100 placeholder:text-slate-500 transition-colors focus:border-cyan-400/50 focus:bg-white/[0.05] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Qidiruvni tozalash"
              className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Chat History List */}
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        {sessions.length === 0 ? (
          <div className="mt-5 px-3 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-400">
              <MessageSquare className="h-4 w-4" />
            </div>
            <p className="mt-2.5 text-xs font-medium text-slate-300">
              Hozircha suhbatlar yo‘q
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              AI Yordamchiga birinchi savolingizni yuboring.
            </p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="mt-5 px-3 text-center">
            <p className="text-xs text-slate-400">Mos suhbat topilmadi</p>
          </div>
        ) : (
          <div className="space-y-4">
            {(["Bugun", "Kecha", "Oldingi"] as const).map((groupName) => {
              const items = grouped[groupName];
              if (items.length === 0) return null;

              return (
                <div key={groupName}>
                  <h3 className="mb-1 px-2 text-[11px] font-medium text-slate-500">
                    {groupName}
                  </h3>
                  <ul className="space-y-1">
                    {items.map((session) => {
                      const isActive =
                        activeSection === "ai-assistant" &&
                        session.id === activeSessionId;
                      const isEditing = editingId === session.id;

                      return (
                        <li key={session.id}>
                          <div
                            className={`group relative flex items-center gap-1.5 rounded-xl px-2.5 py-2 transition-colors duration-150 ${
                              isActive
                                ? "bg-white/[0.07] text-white ring-1 ring-cyan-400/30"
                                : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
                            }`}
                          >
                            {isEditing ? (
                              <div className="flex flex-1 items-center gap-1.5">
                                <input
                                  type="text"
                                  value={editingTitle}
                                  onChange={(e) => setEditingTitle(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") commitRename(session.id);
                                    if (e.key === "Escape") setEditingId(null);
                                  }}
                                  autoFocus
                                  aria-label="Suhbat nomini tahrirlash"
                                  className="min-h-[32px] w-full rounded-lg border border-cyan-400/60 bg-[#060812] px-2 text-xs text-white focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => commitRename(session.id)}
                                  aria-label="Saqlash"
                                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-600 text-white hover:bg-cyan-500"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectSection("ai-assistant");
                                    onSelectSession(session.id);
                                    onCloseMobile();
                                  }}
                                  className="min-w-0 flex-1 text-left focus-visible:outline-none"
                                >
                                  <p className="truncate text-xs font-medium">
                                    {session.title}
                                  </p>
                                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                                    <span>{session.messages.length} xabar</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{formatTime(session.updatedAt)}</span>
                                  </p>
                                </button>

                                <div
                                  className={`flex shrink-0 items-center gap-0.5 transition-opacity ${
                                    isActive
                                      ? "opacity-100"
                                      : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      startRename(session);
                                    }}
                                    aria-label="Nomini o‘zgartirish"
                                    title="Nomini o‘zgartirish"
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDeleteSession(session.id);
                                    }}
                                    aria-label="Suhbatni o‘chirish"
                                    title="Suhbatni o‘chirish"
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-400"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Profile & Clear History */}
      <div className="space-y-2 border-t border-white/[0.07] p-3">
        {sessions.length > 0 && (
          <button
            type="button"
            onClick={onRequestClearHistory}
            className="flex min-h-[36px] w-full items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-200 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" />
            <span>Suhbat tarixini tozalash</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            onSelectSection("dashboard");
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-left transition-colors hover:border-cyan-400/35 hover:bg-white/[0.06]"
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {progress.profile.name}
            </p>
            <p className="truncate text-[11px] text-slate-400">{rankLabel}</p>
          </div>
          <span className="shrink-0 font-mono text-xs font-semibold text-cyan-300 tabular-nums">
            {progress.xp} XP
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[285px] shrink-0 border-r border-white/[0.07] lg:block">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 h-full w-[295px] max-w-[85vw] border-r border-white/10 shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
