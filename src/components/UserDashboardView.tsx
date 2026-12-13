import { useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  GraduationCap,
  Lock,
  Pencil,
  Trophy,
  User,
} from "lucide-react";
import { ACHIEVEMENTS, getUserRankLabel } from "../data/achievements";
import { COURSES } from "../data/courses";
import { PlatformProgress, UserProfile } from "../types/chat";

interface UserDashboardViewProps {
  progress: PlatformProgress;
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenCourse: (courseId: string) => void;
}

export function UserDashboardView({
  progress,
  onUpdateProfile,
  onOpenCourse,
}: UserDashboardViewProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(progress.profile.name);
  const [goalInput, setGoalInput] = useState(progress.profile.goal);

  const totalLessons = COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
  const completedCount = progress.completedLessonIds.length;
  const overallPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const quizValues = Object.values(progress.quizScores);
  const avgQuizScore =
    quizValues.length > 0
      ? Math.round(
          quizValues.reduce((sum, v) => sum + v, 0) / quizValues.length
        )
      : 0;

  const rankLabel = getUserRankLabel(progress.xp);
  const unlockedCount = ACHIEVEMENTS.filter((a) =>
    a.checkUnlocked(progress)
  ).length;

  const handleSaveProfile = () => {
    const trimmedName = nameInput.trim() || "O‘quvchi";
    const trimmedGoal =
      goalInput.trim() || "Sun’iy intellekt va dasturlashni mukammal o‘rganish";
    onUpdateProfile({
      name: trimmedName,
      goal: trimmedGoal,
      levelLabel: rankLabel,
    });
    setEditingProfile(false);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Profile Banner */}
        <section className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0E152D] via-[#0B1021] to-[#0A1628] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 text-white shadow-lg shadow-cyan-950/40">
                <User className="h-7 w-7" />
              </div>

              {editingProfile ? (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Ismingiz"
                    aria-label="Foydalanuvchi ismi"
                    className="min-h-[38px] w-full max-w-xs rounded-xl border border-cyan-400/50 bg-[#060812] px-3 text-sm font-semibold text-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    placeholder="Ta’lim maqsadingiz"
                    aria-label="Ta’lim maqsadi"
                    className="min-h-[38px] w-full max-w-md rounded-xl border border-white/15 bg-[#060812] px-3 text-xs text-slate-200 focus:border-cyan-400/50 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Saqlash</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNameInput(progress.profile.name);
                        setGoalInput(progress.profile.goal);
                        setEditingProfile(false);
                      }}
                      className="inline-flex min-h-[36px] items-center rounded-xl border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/[0.06]"
                    >
                      Bekor qilish
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300">
                    <span className="font-semibold">{rankLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{progress.xp} XP</span>
                  </div>
                  <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                    {progress.profile.name}
                  </h1>
                  <p className="mt-1 text-sm text-slate-400">
                    {progress.profile.goal}
                  </p>
                </div>
              )}
            </div>

            {!editingProfile && (
              <button
                type="button"
                onClick={() => setEditingProfile(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Profilni tahrirlash</span>
              </button>
            )}
          </div>
        </section>

        {/* Key Metrics */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Jami to‘plangan ball</span>
              <Trophy className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white tabular-nums">
              {progress.xp} XP
            </p>
            <p className="mt-1 text-xs text-slate-400">{rankLabel}</p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>O‘quv jarayoni</span>
              <GraduationCap className="h-4 w-4 text-violet-300" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white tabular-nums">
              {overallPercent}%
            </p>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              {completedCount} / {totalLessons} dars yakunlandi
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Amaliy kod mashqlari</span>
              <Code2 className="h-4 w-4 text-blue-300" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white tabular-nums">
              {progress.passedExerciseIds.length}
            </p>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              AI Kod tahlili: {progress.codeHelperCount} marta
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Testlar o‘rtacha natijasi</span>
              <Award className="h-4 w-4 text-emerald-300" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white tabular-nums">
              {quizValues.length > 0 ? `${avgQuizScore}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              Yutuqlar: {unlockedCount} / {ACHIEVEMENTS.length}
            </p>
          </div>
        </section>

        {/* Course Progress + Achievements */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Course Progress */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-5 lg:col-span-6">
            <h2 className="text-base font-semibold text-white">
              Kurslar bo‘yicha natijalar
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Davom ettirish uchun istalgan kursni bosing.
            </p>

            <div className="mt-4 space-y-3">
              {COURSES.map((course) => {
                const done = course.lessons.filter((l) =>
                  progress.completedLessonIds.includes(l.id)
                ).length;
                const pct = Math.round((done / course.lessons.length) * 100);

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => onOpenCourse(course.id)}
                    className="w-full rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-left transition-colors hover:border-cyan-400/40 hover:bg-white/[0.05]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">
                        {course.title}
                      </span>
                      <span className="text-xs font-medium text-cyan-300 tabular-nums">
                        {done}/{course.lessons.length} · {pct}%
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Achievements */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                Yutuqlar va nishonlar
              </h2>
              <span className="text-xs font-medium text-cyan-300 tabular-nums">
                {unlockedCount} / {ACHIEVEMENTS.length} ochilgan
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = ach.checkUnlocked(progress);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      unlocked
                        ? "border-cyan-400/40 bg-gradient-to-br from-violet-600/15 via-blue-600/10 to-cyan-500/15"
                        : "border-white/[0.06] bg-white/[0.02] opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {unlocked ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                        )}
                        <span className="text-xs font-semibold text-white">
                          {ach.title}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-medium ${
                          unlocked ? "text-emerald-300" : "text-slate-500"
                        }`}
                      >
                        {unlocked ? "Ochildi" : "Qulflangan"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {ach.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Lesson & Activity History */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0B1021]/95 p-5">
          <h2 className="text-base font-semibold text-white">
            Darslar va faoliyat tarixi
          </h2>

          {progress.history.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] py-8 text-center">
              <BookOpen className="h-6 w-6 text-slate-500" />
              <p className="mt-2.5 text-sm font-medium text-slate-300">
                Hozircha faoliyat tarixi bo‘sh
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Dasturlash maktabida darslarni yakunlang yoki AI vositalaridan foydalaning.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.07]">
              {progress.history.slice(0, 12).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 bg-white/[0.015] px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {entry.lessonTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {entry.courseTitle}
                      {entry.scoreText ? ` · ${entry.scoreText}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums">
                    <span className="font-semibold text-cyan-300">
                      +{entry.xpEarned} XP
                    </span>
                    <span className="text-slate-500">
                      {new Date(entry.completedAt).toLocaleTimeString("uz-UZ", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
