import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eraser, Menu, Plus } from "lucide-react";
import { ChatView } from "./components/ChatView";
import { CodeHelperView } from "./components/CodeHelperView";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { CreativeStudioView } from "./components/CreativeStudioView";
import { MessageComposer } from "./components/MessageComposer";
import { ProgrammingSchoolView } from "./components/ProgrammingSchoolView";
import { Sidebar } from "./components/Sidebar";
import { UserDashboardView } from "./components/UserDashboardView";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { getUserRankLabel } from "./data/achievements";
import { COURSES } from "./data/courses";
import { MODE_LABELS } from "./data/modes";
import {
  AssistantMode,
  ChatMessage,
  ChatSession,
  Lesson,
  PlatformProgress,
  PlatformSection,
  StudioCreation,
  UserProfile,
} from "./types/chat";
import { streamSseEndpoint } from "./utils/streamApi";

const SESSIONS_STORAGE_KEY = "olam_ai_sessions_v1";
const PROGRESS_STORAGE_KEY = "olam_ai_progress_v1";
const STUDIO_STORAGE_KEY = "olam_ai_studio_v1";

const DEFAULT_PROGRESS: PlatformProgress = {
  profile: {
    name: "O‘quvchi",
    goal: "Dasturlash va sun’iy intellekt ko‘nikmalarini rivojlantirish",
    levelLabel: "Yangi Boshlovchi",
  },
  xp: 0,
  completedLessonIds: [],
  passedExerciseIds: [],
  quizScores: {},
  history: [],
  codeHelperCount: 0,
  creativeStudioCount: 0,
  aiMessagesCount: 0,
};

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function deriveChatTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "Yangi suhbat";
  return cleaned.length > 42 ? `${cleaned.slice(0, 42)}...` : cleaned;
}

function loadSavedSessions(): ChatSession[] {
  try {
    const raw =
      localStorage.getItem(SESSIONS_STORAGE_KEY) ||
      localStorage.getItem("dostim_ai_sessions_v1");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedProgress(): PlatformProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlatformProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      profile: {
        ...DEFAULT_PROGRESS.profile,
        ...(parsed.profile ?? {}),
      },
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      passedExerciseIds: Array.isArray(parsed.passedExerciseIds)
        ? parsed.passedExerciseIds
        : [],
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === "object"
          ? parsed.quizScores
          : {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function loadSavedStudioCreations(): StudioCreation[] {
  try {
    const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const SECTION_TITLES: Record<PlatformSection, string> = {
  "ai-assistant": "OLAM AI",
  "programming-school": "Dasturlash maktabi",
  "code-helper": "AI Kod Yordamchisi",
  "creative-studio": "Ijodiy studiya",
  dashboard: "Foydalanuvchi kabineti",
};

export default function App() {
  const [activeSection, setActiveSection] =
    useState<PlatformSection>("ai-assistant");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("python");
  const [sessions, setSessions] = useState<ChatSession[]>(loadSavedSessions);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const saved = loadSavedSessions();
    if (saved.length === 0) return null;
    const latest = [...saved].sort((a, b) => b.updatedAt - a.updatedAt)[0];
    return latest?.id ?? null;
  });
  const [progress, setProgress] =
    useState<PlatformProgress>(loadSavedProgress);
  const [studioCreations, setStudioCreations] = useState<StudioCreation[]>(
    loadSavedStudioCreations
  );

  const [selectedMode, setSelectedMode] = useState<AssistantMode>("general");
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [confirmState, setConfirmState] = useState<
    "clear-chat" | "clear-history" | null
  >(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota issues
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STUDIO_STORAGE_KEY,
        JSON.stringify(studioCreations.slice(0, 20))
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [studioCreations]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );

  const activeMessages = activeSession?.messages ?? [];
  const hasMessages = activeMessages.length > 0;

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const streamAssistantResponse = useCallback(
    async (
      sessionId: string,
      historyForApi: Array<{ role: "user" | "assistant"; content: string }>,
      assistantMessageId: string,
      mode: AssistantMode
    ) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsStreaming(true);

      const updateAssistantMessage = (
        updater: (msg: ChatMessage) => ChatMessage
      ) => {
        setSessions((prev) =>
          prev.map((session) => {
            if (session.id !== sessionId) return session;
            return {
              ...session,
              updatedAt: Date.now(),
              messages: session.messages.map((m) =>
                m.id === assistantMessageId ? updater(m) : m
              ),
            };
          })
        );
      };

      try {
        await streamSseEndpoint(
          "/api/chat",
          { messages: historyForApi, mode },
          controller.signal,
          {
            onChunk: (text) => {
              updateAssistantMessage((m) => ({
                ...m,
                content: m.content + text,
                isError: false,
              }));
            },
            onError: (errMsg) => {
              updateAssistantMessage((m) => ({
                ...m,
                content: errMsg,
                isError: true,
              }));
            },
          }
        );
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          updateAssistantMessage((m) => ({
            ...m,
            content:
              m.content.trim().length > 0
                ? m.content
                : "Javob yaratish to‘xtatildi.",
          }));
          return;
        }

        updateAssistantMessage((m) => ({
          ...m,
          content:
            "Tarmoqqa ulanishda muammo yuz berdi. Internet aloqasini tekshirib, qayta urining.",
          isError: true,
        }));
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsStreaming(false);
      }
    },
    []
  );

  const sendMessage = useCallback(
    async (
      overrideText?: string,
      overrideMode?: AssistantMode,
      forceNewSession?: boolean
    ) => {
      const text = (overrideText ?? inputValue).trim();
      if (!text || isStreaming) return;

      const modeToUse =
        overrideMode ??
        (!forceNewSession ? activeSession?.mode : undefined) ??
        selectedMode;
      const now = Date.now();
      const userMsg: ChatMessage = {
        id: createId(),
        role: "user",
        content: text,
        createdAt: now,
        mode: modeToUse,
      };
      const assistantMsg: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: "",
        createdAt: now + 1,
        mode: modeToUse,
      };

      if (!overrideText) {
        setInputValue("");
      }

      setProgress((prev) => {
        const nextXp = prev.xp + 5;
        return {
          ...prev,
          xp: nextXp,
          aiMessagesCount: prev.aiMessagesCount + 1,
          profile: {
            ...prev.profile,
            levelLabel: getUserRankLabel(nextXp),
          },
        };
      });

      let targetSessionId = forceNewSession ? null : activeSession?.id ?? null;
      let historyForApi: Array<{ role: "user" | "assistant"; content: string }> =
        [];

      if (!targetSessionId) {
        const newSessionId = createId();
        targetSessionId = newSessionId;
        const newSession: ChatSession = {
          id: newSessionId,
          title: deriveChatTitle(text),
          mode: modeToUse,
          messages: [userMsg, assistantMsg],
          createdAt: now,
          updatedAt: now,
        };
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(newSessionId);
        historyForApi = [{ role: "user", content: text }];
      } else {
        const currentMessages = activeSession?.messages ?? [];
        const validPrior = currentMessages
          .filter((m) => !m.isError && m.content.trim().length > 0)
          .map((m) => ({ role: m.role, content: m.content }));
        historyForApi = [...validPrior, { role: "user", content: text }];

        setSessions((prev) =>
          prev.map((session) => {
            if (session.id !== targetSessionId) return session;
            const shouldSetTitle = session.messages.length === 0;
            return {
              ...session,
              title: shouldSetTitle ? deriveChatTitle(text) : session.title,
              mode: modeToUse,
              updatedAt: now,
              messages: [...session.messages, userMsg, assistantMsg],
            };
          })
        );
      }

      await streamAssistantResponse(
        targetSessionId,
        historyForApi,
        assistantMsg.id,
        modeToUse
      );
    },
    [
      activeSession,
      inputValue,
      isStreaming,
      selectedMode,
      streamAssistantResponse,
    ]
  );

  const handleRegenerateOrRetry = useCallback(async () => {
    if (!activeSession || isStreaming) return;
    const msgs = activeSession.messages;
    if (msgs.length === 0) return;

    const lastMsg = msgs[msgs.length - 1];
    const baseMessages =
      lastMsg.role === "assistant" ? msgs.slice(0, -1) : msgs;

    if (baseMessages.length === 0) return;

    const newAssistantMsg: ChatMessage = {
      id: createId(),
      role: "assistant",
      content: "",
      createdAt: Date.now(),
      mode: activeSession.mode,
    };

    const historyForApi = baseMessages
      .filter((m) => !m.isError && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    if (historyForApi.length === 0) return;

    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSession.id
          ? {
              ...session,
              updatedAt: Date.now(),
              messages: [...baseMessages, newAssistantMsg],
            }
          : session
      )
    );

    await streamAssistantResponse(
      activeSession.id,
      historyForApi,
      newAssistantMsg.id,
      activeSession.mode
    );
  }, [activeSession, isStreaming, streamAssistantResponse]);

  const handleNewChat = useCallback(() => {
    stopStreaming();
    setActiveSessionId(null);
    setSelectedMode("general");
    setInputValue("");
    setFocusTrigger((n) => n + 1);
  }, [stopStreaming]);

  const handleSelectSession = useCallback(
    (id: string) => {
      if (id === activeSessionId) return;
      stopStreaming();
      setActiveSessionId(id);
      const found = sessions.find((s) => s.id === id);
      if (found) {
        setSelectedMode(found.mode);
      }
    },
    [activeSessionId, sessions, stopStreaming]
  );

  const handleDeleteSession = useCallback(
    (id: string) => {
      if (id === activeSessionId) {
        stopStreaming();
        setActiveSessionId(null);
      }
      setSessions((prev) => prev.filter((s) => s.id !== id));
    },
    [activeSessionId, stopStreaming]
  );

  const handleRenameSession = useCallback((id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle } : s))
    );
  }, []);

  const handleClearCurrentChat = useCallback(() => {
    if (!activeSessionId) return;
    stopStreaming();
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? { ...s, messages: [], title: "Yangi suhbat", updatedAt: Date.now() }
          : s
      )
    );
    setConfirmState(null);
    setFocusTrigger((n) => n + 1);
  }, [activeSessionId, stopStreaming]);

  const handleClearAllHistory = useCallback(() => {
    stopStreaming();
    setSessions([]);
    setActiveSessionId(null);
    setSelectedMode("general");
    setConfirmState(null);
  }, [stopStreaming]);

  const handleModeSelect = useCallback(
    (mode: AssistantMode) => {
      setSelectedMode(mode);
      if (activeSessionId) {
        setSessions((prev) =>
          prev.map((s) => (s.id === activeSessionId ? { ...s, mode } : s))
        );
      }
      setFocusTrigger((n) => n + 1);
    },
    [activeSessionId]
  );

  // Programming School handlers
  const handleCompleteLesson = useCallback((lesson: Lesson) => {
    setProgress((prev) => {
      if (prev.completedLessonIds.includes(lesson.id)) return prev;
      const courseTitle =
        COURSES.find((c) => c.id === lesson.courseId)?.title ?? "Kurs";
      const nextXp = prev.xp + lesson.xpReward;
      return {
        ...prev,
        xp: nextXp,
        completedLessonIds: [...prev.completedLessonIds, lesson.id],
        profile: {
          ...prev.profile,
          levelLabel: getUserRankLabel(nextXp),
        },
        history: [
          {
            id: createId(),
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            courseTitle,
            type: "lesson",
            scoreText: "Dars yakunlandi",
            xpEarned: lesson.xpReward,
            completedAt: Date.now(),
          },
          ...prev.history,
        ],
      };
    });
  }, []);

  const handlePassExercise = useCallback((lesson: Lesson) => {
    setProgress((prev) => {
      if (prev.passedExerciseIds.includes(lesson.id)) return prev;
      const courseTitle =
        COURSES.find((c) => c.id === lesson.courseId)?.title ?? "Kurs";
      const xpGain = 30;
      const nextXp = prev.xp + xpGain;
      return {
        ...prev,
        xp: nextXp,
        passedExerciseIds: [...prev.passedExerciseIds, lesson.id],
        profile: {
          ...prev.profile,
          levelLabel: getUserRankLabel(nextXp),
        },
        history: [
          {
            id: createId(),
            lessonId: lesson.id,
            lessonTitle: `${lesson.title} — Amaliy mashq`,
            courseTitle,
            type: "exercise",
            scoreText: "Muvaffaqiyatli bajarildi",
            xpEarned: xpGain,
            completedAt: Date.now(),
          },
          ...prev.history,
        ],
      };
    });
  }, []);

  const handleRecordQuizScore = useCallback(
    (lesson: Lesson, scorePercent: number) => {
      setProgress((prev) => {
        const previousBest = prev.quizScores[lesson.id];
        const isFirstTime = previousBest === undefined;
        const xpGain = isFirstTime ? (scorePercent >= 70 ? 25 : 10) : 0;
        const nextXp = prev.xp + xpGain;
        const courseTitle =
          COURSES.find((c) => c.id === lesson.courseId)?.title ?? "Kurs";

        return {
          ...prev,
          xp: nextXp,
          quizScores: {
            ...prev.quizScores,
            [lesson.id]:
              previousBest !== undefined
                ? Math.max(previousBest, scorePercent)
                : scorePercent,
          },
          profile: {
            ...prev.profile,
            levelLabel: getUserRankLabel(nextXp),
          },
          history: [
            {
              id: createId(),
              lessonId: lesson.id,
              lessonTitle: `${lesson.title} — Test sinovi`,
              courseTitle,
              type: "quiz",
              scoreText: `${scorePercent}% natija`,
              xpEarned: xpGain,
              completedAt: Date.now(),
            },
            ...prev.history,
          ],
        };
      });
    },
    []
  );

  const handleAskAiAboutLesson = useCallback(
    (lesson: Lesson) => {
      setActiveSection("ai-assistant");
      setSelectedMode("learning");
      const prompt = `Men OLAM AI Dasturlash maktabida "${lesson.title}" mavzusini o‘rganyapman. Ushbu mavzuni sodda hayotiy misollar bilan yanada chuqurroq tushuntirib ber.`;
      void sendMessage(prompt, "learning", true);
    },
    [sendMessage]
  );

  const handleRecordCodeHelperUsage = useCallback(
    (actionLabel: string, xpReward: number) => {
      setProgress((prev) => {
        const nextXp = prev.xp + xpReward;
        return {
          ...prev,
          xp: nextXp,
          codeHelperCount: prev.codeHelperCount + 1,
          profile: {
            ...prev.profile,
            levelLabel: getUserRankLabel(nextXp),
          },
          history: [
            {
              id: createId(),
              lessonId: "code-helper",
              lessonTitle: actionLabel,
              courseTitle: "AI Kod Yordamchisi",
              type: "code-helper",
              xpEarned: xpReward,
              completedAt: Date.now(),
            },
            ...prev.history,
          ],
        };
      });
    },
    []
  );

  const handleSaveStudioCreation = useCallback((creation: StudioCreation) => {
    setStudioCreations((prev) => [creation, ...prev].slice(0, 20));
    setProgress((prev) => {
      const xpReward = 15;
      const nextXp = prev.xp + xpReward;
      return {
        ...prev,
        xp: nextXp,
        creativeStudioCount: prev.creativeStudioCount + 1,
        profile: {
          ...prev.profile,
          levelLabel: getUserRankLabel(nextXp),
        },
        history: [
          {
            id: createId(),
            lessonId: creation.id,
            lessonTitle:
              creation.prompt.length > 48
                ? `${creation.prompt.slice(0, 48)}...`
                : creation.prompt,
            courseTitle: "Ijodiy studiya",
            type: "creative",
            xpEarned: xpReward,
            completedAt: creation.createdAt,
          },
          ...prev.history,
        ],
      };
    });
  }, []);

  const handleUpdateProfile = useCallback((profile: UserProfile) => {
    setProgress((prev) => ({
      ...prev,
      profile,
    }));
  }, []);

  const headerTitle =
    activeSection === "ai-assistant"
      ? activeSession && hasMessages
        ? activeSession.title
        : "OLAM AI"
      : SECTION_TITLES[activeSection];

  return (
    <div className="relative flex h-[100dvh] w-full overflow-hidden bg-[#060812] text-slate-100">
      {/* Futuristic purple, blue, and cyan atmospheric glow */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-44 left-1/4 h-[420px] w-[420px] rounded-full bg-violet-700/15 blur-[140px]" />
        <div className="absolute top-1/3 right-1/4 h-80 w-80 rounded-full bg-blue-600/12 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/2 h-80 w-80 rounded-full bg-cyan-500/12 blur-[130px]" />
      </div>

      {/* Left Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        sessions={sessions}
        activeSessionId={activeSessionId}
        progress={progress}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        onRequestClearHistory={() => setConfirmState("clear-history")}
      />

      {/* Main Content Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] bg-[#060812]/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Menyuni ochish"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-200 transition-colors hover:bg-white/[0.08] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <h2 className="truncate text-sm font-semibold text-white sm:text-base">
              {headerTitle}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeSection === "ai-assistant" && hasMessages && (
              <>
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap shrink-0 sm:hidden"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Yangi</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmState("clear-chat")}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-200 whitespace-nowrap shrink-0"
                >
                  <Eraser className="h-3.5 w-3.5 shrink-0" />
                  <span>Suhbatni tozalash</span>
                </button>
              </>
            )}

            {activeSection === "ai-assistant" &&
              !hasMessages &&
              selectedMode !== "general" && (
                <span className="hidden text-xs font-medium text-cyan-300 sm:inline whitespace-nowrap">
                  {MODE_LABELS[selectedMode]}
                </span>
              )}

            {activeSection !== "ai-assistant" && (
              <button
                type="button"
                onClick={() => setActiveSection("ai-assistant")}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
              >
                <span>AI Yordamchiga o‘tish</span>
              </button>
            )}
          </div>
        </header>

        {/* Active Section Viewport */}
        {activeSection === "ai-assistant" && (
          <>
            {hasMessages ? (
              <ChatView
                messages={activeMessages}
                isStreaming={isStreaming}
                onRegenerate={handleRegenerateOrRetry}
                onRetry={handleRegenerateOrRetry}
              />
            ) : (
              <div className="flex flex-1 overflow-y-auto">
                <WelcomeScreen
                  selectedMode={selectedMode}
                  onSelectMode={handleModeSelect}
                  onSelectPrompt={(prompt, mode) => {
                    setSelectedMode(mode);
                    void sendMessage(prompt, mode);
                  }}
                  onNavigateSection={setActiveSection}
                />
              </div>
            )}

            <MessageComposer
              value={inputValue}
              onChange={setInputValue}
              onSend={() => void sendMessage()}
              onStop={stopStreaming}
              isStreaming={isStreaming}
              activeMode={activeSession?.mode ?? selectedMode}
              onClearMode={() => handleModeSelect("general")}
              focusTrigger={focusTrigger}
            />
          </>
        )}

        {activeSection === "programming-school" && (
          <ProgrammingSchoolView
            progress={progress}
            initialCourseId={selectedCourseId}
            onCompleteLesson={handleCompleteLesson}
            onPassExercise={handlePassExercise}
            onRecordQuizScore={handleRecordQuizScore}
            onAskAiAboutLesson={handleAskAiAboutLesson}
          />
        )}

        {activeSection === "code-helper" && (
          <CodeHelperView
            onRecordUsage={handleRecordCodeHelperUsage}
            onContinueInChat={(prompt) => {
              setActiveSection("ai-assistant");
              setSelectedMode("coding");
              void sendMessage(prompt, "coding", true);
            }}
          />
        )}

        {activeSection === "creative-studio" && (
          <CreativeStudioView
            creations={studioCreations}
            onSaveCreation={handleSaveStudioCreation}
          />
        )}

        {activeSection === "dashboard" && (
          <UserDashboardView
            progress={progress}
            onUpdateProfile={handleUpdateProfile}
            onOpenCourse={(courseId) => {
              setSelectedCourseId(courseId);
              setActiveSection("programming-school");
            }}
          />
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmDialog
        open={confirmState !== null}
        title={
          confirmState === "clear-history"
            ? "Barcha suhbat tarixini o‘chirish"
            : "Joriy suhbatni tozalash"
        }
        description={
          confirmState === "clear-history"
            ? "Saqlangan barcha suhbatlar butunlay o‘chiriladi. Bu amalni ortga qaytarib bo‘lmaydi."
            : "Ushbu suhbatdagi barcha xabarlar o‘chiriladi va boshlang‘ich oynaga qaytasiz."
        }
        confirmLabel={
          confirmState === "clear-history" ? "Hammasini o‘chirish" : "Tozalash"
        }
        onConfirm={
          confirmState === "clear-history"
            ? handleClearAllHistory
            : handleClearCurrentChat
        }
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
