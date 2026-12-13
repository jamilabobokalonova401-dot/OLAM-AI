import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  HelpCircle,
  Loader2,
  MessageSquarePlus,
  Play,
  RotateCcw,
} from "lucide-react";
import { COURSES } from "../data/courses";
import { Lesson, PlatformProgress } from "../types/chat";
import { MarkdownMessage } from "./MarkdownMessage";

interface ProgrammingSchoolViewProps {
  progress: PlatformProgress;
  initialCourseId?: string;
  onCompleteLesson: (lesson: Lesson) => void;
  onPassExercise: (lesson: Lesson) => void;
  onRecordQuizScore: (lesson: Lesson, scorePercent: number) => void;
  onAskAiAboutLesson: (lesson: Lesson) => void;
}

type LessonTab = "theory" | "exercise" | "quiz";

export function ProgrammingSchoolView({
  progress,
  initialCourseId,
  onCompleteLesson,
  onPassExercise,
  onRecordQuizScore,
  onAskAiAboutLesson,
}: ProgrammingSchoolViewProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    initialCourseId && COURSES.some((c) => c.id === initialCourseId)
      ? initialCourseId
      : COURSES[0].id
  );

  const selectedCourse =
    COURSES.find((c) => c.id === selectedCourseId) ?? COURSES[0];

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    selectedCourse.lessons[0].id
  );
  const [activeTab, setActiveTab] = useState<LessonTab>("theory");

  useEffect(() => {
    if (initialCourseId && COURSES.some((c) => c.id === initialCourseId)) {
      setSelectedCourseId(initialCourseId);
      const found = COURSES.find((c) => c.id === initialCourseId);
      if (found) {
        setSelectedLessonId(found.lessons[0].id);
        setActiveTab("theory");
      }
    }
  }, [initialCourseId]);

  const activeLesson =
    selectedCourse.lessons.find((l) => l.id === selectedLessonId) ??
    selectedCourse.lessons[0];

  // Exercise state
  const [exerciseCode, setExerciseCode] = useState(
    activeLesson.exercise.starterCode
  );
  const [showHint, setShowHint] = useState(false);
  const [checkingCode, setCheckingCode] = useState(false);
  const [exerciseResult, setExerciseResult] = useState<{
    passed: boolean;
    feedback: string;
    improvedCode: string;
  } | null>(null);
  const [exerciseError, setExerciseError] = useState<string | null>(null);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const selectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    const course = COURSES.find((c) => c.id === courseId) ?? COURSES[0];
    const nextLesson = course.lessons[0];
    setSelectedLessonId(nextLesson.id);
    setActiveTab("theory");
    setExerciseCode(nextLesson.exercise.starterCode);
    setExerciseResult(null);
    setExerciseError(null);
    setShowHint(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const selectLesson = (lesson: Lesson) => {
    setSelectedLessonId(lesson.id);
    setActiveTab("theory");
    setExerciseCode(lesson.exercise.starterCode);
    setExerciseResult(null);
    setExerciseError(null);
    setShowHint(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleEvaluateCode = async () => {
    setCheckingCode(true);
    setExerciseError(null);
    setExerciseResult(null);

    try {
      const response = await fetch("/api/evaluate-exercise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonTitle: activeLesson.title,
          language: selectedCourse.language,
          taskPrompt: activeLesson.exercise.description,
          userCode: exerciseCode,
        }),
      });

      const data = (await response.json()) as {
        passed?: boolean;
        feedback?: string;
        improvedCode?: string;
        error?: string;
      };

      if (!response.ok || data.error) {
        setExerciseError(
          data.error || "Kodni tekshirishda xatolik yuz berdi."
        );
        return;
      }

      const result = {
        passed: Boolean(data.passed),
        feedback: data.feedback || "",
        improvedCode: data.improvedCode || exerciseCode,
      };
      setExerciseResult(result);

      if (result.passed) {
        onPassExercise(activeLesson);
      }
    } catch {
      setExerciseError(
        "Serverga ulanib bo‘lmadi. Iltimos, qayta urinib ko‘ring."
      );
    } finally {
      setCheckingCode(false);
    }
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    const total = activeLesson.quiz.length;
    const correctCount = activeLesson.quiz.reduce(
      (sum, q) => sum + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const scorePercent = Math.round((correctCount / total) * 100);
    onRecordQuizScore(activeLesson, scorePercent);
  };

  const isLessonCompleted = progress.completedLessonIds.includes(activeLesson.id);
  const isExercisePassed = progress.passedExerciseIds.includes(activeLesson.id);
  const savedQuizScore = progress.quizScores[activeLesson.id];

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Course Selector Cards */}
        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-white sm:text-2xl">
                Dasturlash maktabi
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Boshlang‘ichdan ilg‘or darajagacha nazariya, amaliy mashqlar va testlar bilan o‘rganing.
              </p>
            </div>
            <div className="text-xs font-medium text-cyan-300 tabular-nums">
              Yakunlangan darslar: {progress.completedLessonIds.length} /{" "}
              {COURSES.reduce((acc, c) => acc + c.lessons.length, 0)}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {COURSES.map((course) => {
              const completedInCourse = course.lessons.filter((l) =>
                progress.completedLessonIds.includes(l.id)
              ).length;
              const pct = Math.round(
                (completedInCourse / course.lessons.length) * 100
              );
              const isSelected = course.id === selectedCourse.id;

              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => selectCourse(course.id)}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    isSelected
                      ? "border-cyan-400/60 bg-gradient-to-br from-violet-600/20 via-blue-600/15 to-cyan-500/20 shadow-lg shadow-cyan-950/35"
                      : "border-white/[0.08] bg-[#0B1021]/90 hover:border-cyan-400/35 hover:bg-[#101730]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-cyan-300">
                        {course.language}
                      </span>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {completedInCourse}/{course.lessons.length} dars
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-semibold text-white">
                      {course.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {course.subtitle}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                      <span>{course.levelRange}</span>
                      <span className="font-semibold text-slate-200">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Lesson Workspace Split */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Lesson Curriculum List */}
          <aside className="space-y-2.5 lg:col-span-4">
            <h3 className="text-sm font-semibold text-slate-200">
              {selectedCourse.title} darslari
            </h3>
            <div className="space-y-2">
              {selectedCourse.lessons.map((lesson, idx) => {
                const isSelected = lesson.id === activeLesson.id;
                const done = progress.completedLessonIds.includes(lesson.id);

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => selectLesson(lesson)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? "border-cyan-400/55 bg-white/[0.07]"
                        : "border-white/[0.07] bg-[#0B1021]/80 hover:border-white/15 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold tabular-nums ${
                        done
                          ? "bg-emerald-500/20 text-emerald-300"
                          : isSelected
                          ? "bg-cyan-500/20 text-cyan-200"
                          : "bg-white/[0.06] text-slate-300"
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">
                        {lesson.title}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400 tabular-nums">
                        <span>{lesson.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.durationMinutes} daq</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-cyan-300">+{lesson.xpReward} XP</span>
                      </p>
                    </div>
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Lesson Interactive Stage */}
          <motion.div
            key={activeLesson.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-5 sm:p-6 lg:col-span-8"
          >
            {/* Lesson Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                  <span className="font-semibold text-cyan-300">
                    {selectedCourse.language}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLesson.level}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {activeLesson.durationMinutes} daqiqa
                  </span>
                </div>
                <h2 className="mt-1.5 text-lg font-bold text-white sm:text-xl">
                  {activeLesson.title}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {activeLesson.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onAskAiAboutLesson(activeLesson)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-violet-400/35 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-500/25 whitespace-nowrap shrink-0"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>AI Ustozdan so‘rash</span>
              </button>
            </div>

            {/* Lesson Mode Tabs */}
            <div className="mt-4 flex flex-wrap gap-1.5 rounded-xl border border-white/[0.07] bg-[#070A16] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("theory")}
                className={`flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === "theory"
                    ? "bg-gradient-to-r from-violet-600/80 to-blue-600/80 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Nazariya va misol</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("exercise")}
                className={`flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === "exercise"
                    ? "bg-gradient-to-r from-blue-600/80 to-cyan-600/80 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>
                  Amaliy mashq{isExercisePassed ? " ✓" : ""}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("quiz")}
                className={`flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === "quiz"
                    ? "bg-gradient-to-r from-cyan-600/80 to-violet-600/80 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Award className="h-3.5 w-3.5" />
                <span>
                  Test sinovi
                  {savedQuizScore !== undefined ? ` (${savedQuizScore}%)` : ""}
                </span>
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === "theory" && (
              <div className="mt-5 space-y-5">
                <MarkdownMessage content={activeLesson.theoryMarkdown} />
                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-300">
                    Kod namunasi
                  </p>
                  <MarkdownMessage
                    content={`\`\`\`${activeLesson.codeLanguage}\n${activeLesson.codeExample}\n\`\`\``}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab("exercise")}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap"
                  >
                    <Code2 className="h-4 w-4 text-cyan-300" />
                    <span>Amaliy mashqqa o‘tish</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onCompleteLesson(activeLesson)}
                    disabled={isLessonCompleted}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap ${
                      isLessonCompleted
                        ? "border border-emerald-500/35 bg-emerald-500/15 text-emerald-300 cursor-default"
                        : "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-white shadow-md hover:from-violet-500 hover:via-blue-500 hover:to-cyan-400"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {isLessonCompleted
                        ? "Dars yakunlangan"
                        : `Darsni yakunlash (+${activeLesson.xpReward} XP)`}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === "exercise" && (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-white/[0.08] bg-[#070A16] p-4">
                  <h3 className="text-sm font-semibold text-white">
                    {activeLesson.exercise.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {activeLesson.exercise.description}
                  </p>
                  {showHint && (
                    <p className="mt-2.5 rounded-lg bg-cyan-500/10 px-3 py-2 text-xs text-cyan-200">
                      Maslahat: {activeLesson.exercise.hint}
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-400">
                      {selectedCourse.language} muharriri
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowHint((v) => !v)}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 hover:bg-white/[0.07]"
                      >
                        <HelpCircle className="h-3.5 w-3.5 text-cyan-300" />
                        <span>{showHint ? "Maslahatni yashirish" : "Maslahat"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExerciseCode(activeLesson.exercise.starterCode);
                          setExerciseResult(null);
                          setExerciseError(null);
                        }}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 hover:bg-white/[0.07]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Boshiga qaytarish</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={exerciseCode}
                    onChange={(e) => setExerciseCode(e.target.value)}
                    rows={8}
                    spellCheck={false}
                    aria-label="Amaliy mashq kodi"
                    className="w-full rounded-xl border border-white/10 bg-[#060812] p-4 font-mono text-sm leading-relaxed text-slate-100 focus:border-cyan-400/60 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleEvaluateCode}
                    disabled={checkingCode || !exerciseCode.trim()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-md transition-all hover:from-violet-500 hover:via-blue-500 hover:to-cyan-400 disabled:opacity-50 whitespace-nowrap"
                  >
                    {checkingCode ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>AI tekshirmoqda...</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        <span>AI bilan tekshirish</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("quiz")}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.08] whitespace-nowrap"
                  >
                    <span>Testga o‘tish</span>
                  </button>
                </div>

                {exerciseError && (
                  <div className="rounded-xl border border-rose-500/35 bg-rose-950/25 p-4 text-sm text-rose-200">
                    {exerciseError}
                  </div>
                )}

                {exerciseResult && (
                  <div
                    className={`space-y-3 rounded-xl border p-4 ${
                      exerciseResult.passed
                        ? "border-emerald-500/35 bg-emerald-950/20"
                        : "border-amber-500/35 bg-amber-950/20"
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        exerciseResult.passed
                          ? "text-emerald-300"
                          : "text-amber-300"
                      }`}
                    >
                      {exerciseResult.passed
                        ? "Tabriklaymiz! Mashq to‘g‘ri bajarildi (+30 XP)"
                        : "Yana bir oz tuzatish kerak"}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {exerciseResult.feedback}
                    </p>
                    {exerciseResult.improvedCode && (
                      <div>
                        <p className="mb-1.5 text-xs font-medium text-slate-400">
                          Tavsiya etilgan kod:
                        </p>
                        <MarkdownMessage
                          content={`\`\`\`${activeLesson.codeLanguage}\n${exerciseResult.improvedCode}\n\`\`\``}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "quiz" && (
              <div className="mt-5 space-y-5">
                {activeLesson.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-white/[0.08] bg-[#070A16] p-4"
                    >
                      <p className="text-sm font-semibold text-white">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="mt-3 space-y-2">
                        {q.options.map((option, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = optIdx === q.correctIndex;
                          let optionStyle =
                            "border-white/[0.08] bg-white/[0.02] text-slate-200 hover:bg-white/[0.06]";

                          if (quizSubmitted) {
                            if (isCorrect) {
                              optionStyle =
                                "border-emerald-500/60 bg-emerald-500/15 text-emerald-200";
                            } else if (isSelected && !isCorrect) {
                              optionStyle =
                                "border-rose-500/60 bg-rose-500/15 text-rose-200";
                            }
                          } else if (isSelected) {
                            optionStyle =
                              "border-cyan-400/60 bg-cyan-500/15 text-white";
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() =>
                                setQuizAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-sm transition-colors ${optionStyle}`}
                            >
                              <span>{option}</span>
                              {quizSubmitted && isCorrect && (
                                <span className="text-xs font-semibold text-emerald-300 whitespace-nowrap">
                                  To‘g‘ri
                                </span>
                              )}
                              {quizSubmitted && isSelected && !isCorrect && (
                                <span className="text-xs font-semibold text-rose-300 whitespace-nowrap">
                                  Noto‘g‘ri
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <p className="mt-3 text-xs leading-relaxed text-slate-300">
                          <span className="font-semibold text-cyan-300">
                            Izoh:{" "}
                          </span>
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={
                        Object.keys(quizAnswers).length <
                        activeLesson.quiz.length
                      }
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white transition-all hover:from-violet-500 hover:via-blue-500 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
                    >
                      <Award className="h-4 w-4" />
                      <span>Natijani tekshirish</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold text-cyan-200 tabular-nums">
                        Natija:{" "}
                        {activeLesson.quiz.reduce(
                          (s, q) =>
                            s + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
                          0
                        )}
                        /{activeLesson.quiz.length} to‘g‘ri (
                        {Math.round(
                          (activeLesson.quiz.reduce(
                            (s, q) =>
                              s +
                              (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
                            0
                          ) /
                            activeLesson.quiz.length) *
                            100
                        )}
                        %)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Qayta yechish</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
