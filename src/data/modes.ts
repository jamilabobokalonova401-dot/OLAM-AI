import { AssistantMode } from "../types/chat";

export interface ModeConfig {
  id: Exclude<AssistantMode, "general">;
  title: string;
  shortDescription: string;
  placeholder: string;
  starterPrompts: string[];
}

export const ASSISTANT_MODES: ModeConfig[] = [
  {
    id: "learning",
    title: "O‘rganish",
    shortDescription: "Murakkab mavzularni sodda va tushunarli misollar bilan o‘rganing.",
    placeholder: "Qaysi mavzuni o‘rganmoqchisiz? Savolingizni yozing...",
    starterPrompts: [
      "Sun’iy intellekt qanday ishlashini oddiy misollar bilan tushuntirib ber",
      "Ingliz tilini tezroq va samarali o‘rganish uchun 5 ta amaliy usul ayt",
      "Kvant kompyuterlari oddiy kompyuterlardan nimasi bilan farq qiladi?",
    ],
  },
  {
    id: "coding",
    title: "Dasturlash",
    shortDescription: "Kod yozish, xatolarni topish va arxitektura bo‘yicha yordam oling.",
    placeholder: "Kodingizni joylang yoki dasturlash bo‘yicha savol bering...",
    starterPrompts: [
      "Python’da ma’lumotlarni saralash uchun tezkor funksiya yozib ber",
      "React’da custom hook qanday yoziladi? Amaliy misol ko‘rsat",
      "REST API va GraphQL o‘rtasidagi asosiy farqlarni tushuntirib ber",
    ],
  },
  {
    id: "translation",
    title: "Tarjima",
    shortDescription: "Matnlarni ma’no va uslubni saqlagan holda ravon tarjima qiling.",
    placeholder: "Tarjima qilmoqchi bo‘lgan matningizni yozing...",
    starterPrompts: [
      "Quyidagi gapni rasmiy ingliz tiliga tarjima qil: «Hamkorligingiz uchun katta rahmat»",
      "«The best way to predict the future is to create it» — o‘zbek tiliga chiroyli tarjima qil",
      "Ishga ariza berish uchun qisqa va professional motivatsion xat tarjima qilib ber",
    ],
  },
  {
    id: "creative",
    title: "Ijodiy g‘oyalar",
    shortDescription: "Yangi loyiha g‘oyalari, matnlar, sarlavhalar va ssenariylar yarating.",
    placeholder: "Qanday mavzuda ijodiy g‘oya yoki matn kerak?",
    starterPrompts: [
      "O‘zbekistonda yoshlar uchun foydali startap bo‘ladigan 5 ta g‘oya taklif qil",
      "Texnologiyalar haqidagi Telegram kanal uchun 10 ta jozibali sarlavha yoz",
      "Samarqand haqida qisqa va ta’sirli video ssenariysi tuzib ber",
    ],
  },
];

export const MODE_LABELS: Record<AssistantMode, string> = {
  general: "Umumiy suhbat",
  learning: "O‘rganish",
  coding: "Dasturlash",
  translation: "Tarjima",
  creative: "Ijodiy g‘oyalar",
};
