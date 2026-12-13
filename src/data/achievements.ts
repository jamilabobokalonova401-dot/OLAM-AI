import { PlatformProgress } from "../types/chat";
import { COURSES } from "./courses";

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpLabel: string;
  checkUnlocked: (progress: PlatformProgress) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first-lesson",
    title: "Birinchi qadam",
    description: "Dasturlash maktabida kamida 1 ta darsni muvaffaqiyatli yakunlang.",
    xpLabel: "+50 XP",
    checkUnlocked: (p) => p.completedLessonIds.length >= 1,
  },
  {
    id: "quiz-master",
    title: "Test bilimdoni",
    description: "Istalgan dars testidan 100% natija ko‘rsating.",
    xpLabel: "Mukammal ball",
    checkUnlocked: (p) => Object.values(p.quizScores).some((score) => score === 100),
  },
  {
    id: "code-practitioner",
    title: "Amaliy dasturchi",
    description: "AI tekshiruvi orqali kamida 1 ta amaliy kod mashqini bajaring.",
    xpLabel: "Amaliyot",
    checkUnlocked: (p) => p.passedExerciseIds.length >= 1,
  },
  {
    id: "python-graduate",
    title: "Python ustasi",
    description: "Python kursidagi barcha darslarni yakunlang.",
    xpLabel: "Kurs yakuni",
    checkUnlocked: (p) => {
      const py = COURSES.find((c) => c.id === "python");
      return Boolean(
        py && py.lessons.every((l) => p.completedLessonIds.includes(l.id))
      );
    },
  },
  {
    id: "ai-engineer",
    title: "Kod tahlilchisi",
    description: "AI Kod Yordamchisidan kamida 2 marta foydalaning.",
    xpLabel: "Tahlil",
    checkUnlocked: (p) => p.codeHelperCount >= 2,
  },
  {
    id: "creative-mind",
    title: "Ijodiy tafakkur",
    description: "Ijodiy Studiya vositalarida kamida 2 ta loyiha yarating.",
    xpLabel: "Ijodkor",
    checkUnlocked: (p) => p.creativeStudioCount >= 2,
  },
  {
    id: "curious-learner",
    title: "Faol tadqiqotchi",
    description: "AI Yordamchi bilan kamida 5 ta savol-javob o‘tkazing.",
    xpLabel: "Muloqot",
    checkUnlocked: (p) => p.aiMessagesCount >= 5,
  },
  {
    id: "xp-250",
    title: "OLAM Yulduzi",
    description: "Platformada jami 250 XP va undan ortiq ball to‘plang.",
    xpLabel: "250+ XP",
    checkUnlocked: (p) => p.xp >= 250,
  },
];

export function getUserRankLabel(xp: number): string {
  if (xp >= 500) return "OLAM Arxitektori";
  if (xp >= 250) return "Katta Dasturchi";
  if (xp >= 120) return "Izlanuvchi Muhandis";
  if (xp >= 40) return "Yosh Dasturchi";
  return "Yangi Boshlovchi";
}
