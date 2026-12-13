export type PlatformSection =
  | "ai-assistant"
  | "programming-school"
  | "code-helper"
  | "creative-studio"
  | "dashboard";

export type AssistantMode =
  | "general"
  | "learning"
  | "coding"
  | "translation"
  | "creative";

export type CodeHelperAction = "write" | "explain" | "debug" | "improve";

export type CreativeTool = "ideas" | "story" | "translate" | "homework";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  mode?: AssistantMode;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  mode: AssistantMode;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export type LessonLevel = "Boshlang‘ich" | "O‘rta" | "Ilg‘or";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonExercise {
  title: string;
  description: string;
  starterCode: string;
  hint: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  level: LessonLevel;
  durationMinutes: number;
  xpReward: number;
  summary: string;
  theoryMarkdown: string;
  codeExample: string;
  codeLanguage: string;
  exercise: LessonExercise;
  quiz: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  language: string;
  levelRange: string;
  lessons: Lesson[];
}

export interface LessonHistoryEntry {
  id: string;
  lessonId: string;
  lessonTitle: string;
  courseTitle: string;
  type: "lesson" | "quiz" | "exercise" | "code-helper" | "creative";
  scoreText?: string;
  xpEarned: number;
  completedAt: number;
}

export interface UserProfile {
  name: string;
  goal: string;
  levelLabel: string;
}

export interface PlatformProgress {
  profile: UserProfile;
  xp: number;
  completedLessonIds: string[];
  passedExerciseIds: string[];
  quizScores: Record<string, number>;
  history: LessonHistoryEntry[];
  codeHelperCount: number;
  creativeStudioCount: number;
  aiMessagesCount: number;
}

export interface StudioCreation {
  id: string;
  tool: CreativeTool;
  prompt: string;
  output: string;
  createdAt: number;
}
