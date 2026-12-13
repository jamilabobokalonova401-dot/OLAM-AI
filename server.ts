import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "2mb" }));

type AssistantMode = "general" | "learning" | "coding" | "translation" | "creative";
type CodeHelperAction = "write" | "explain" | "debug" | "improve";
type CreativeTool = "ideas" | "story" | "translate" | "homework";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

const MODE_INSTRUCTIONS: Record<AssistantMode, string> = {
  general:
    "Foydalanuvchining har qanday savoliga aniq, tushunarli, do‘stona va mantiqiy tartibda javob ber.",
  learning:
    "Sen sabrli va bilimli ustozsan. Murakkab mavzularni oddiy tilda, bosqichma-bosqich, hayotiy misollar bilan tushuntir. Oxirida bilimlarni mustahkamlash uchun qisqa xulosa yoki nazorat savoli taklif qil.",
  coding:
    "Sen tajribali dasturiy ta’minot muhandisisan. Toza, zamonaviy va xavfsiz kod yoz. Kod bloklarida dasturlash tilini aniq ko‘rsat, muhim qismlarni o‘zbek tilida qisqacha izohla va eng yaxshi amaliyotlarni tavsiya qil.",
  translation:
    "Sen professional tarjimonsan. Matnlarni ma’no, uslub va kontekstni saqlagan holda tabiiy va ravon tarjima qil. Zarur bo‘lsa, muhim iboralar bo‘yicha qisqa izoh ber.",
  creative:
    "Sen ijodkor va strategik fikrlovchi hamkorsan. Yangi, o‘ziga xos g‘oyalar, sarlavhalar, ssenariylar, hikoyalar va noodatiy yechimlarni aniq variantlarda taklif qil.",
};

function buildSystemInstruction(mode: AssistantMode): string {
  const modeFocus = MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.general;
  return [
    "Sen OLAM AI — foydalanuvchining o‘zbek tilidagi zamonaviy sun’iy intellekt ta’lim platformasi va aqlli yordamchisisan.",
    "Asosiy qoida: Barcha javoblarni sof, ravon va adabiy o‘zbek tilida (lotin yozuvida) yoz. Faqat foydalanuvchi boshqa tilga tarjima qilishni yoki boshqa tilda yozishni so‘rasa, o‘sha tildan foydalan.",
    "Javoblarni o‘qishga qulay qilib Markdown formatida (sarlavhalar, ro‘yxatlar, qalin matn, kod bloklari) tuz.",
    "Hech qachon yolg‘on ma’lumot to‘qima; agar biror narsa aniq bo‘lmasa, buni ochiq ayt.",
    modeFocus,
  ].join("\n\n");
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function mapGeminiErrorToUzbek(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw === "API_KEY_MISSING") {
    return {
      status: 500,
      message:
        "Gemini API kaliti sozlanmagan. Iltimos, Secrets bo‘limida GEMINI_API_KEY qiymatini tekshiring.",
    };
  }
  if (raw.includes("403") || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message:
        "API kaliti noto‘g‘ri yoki ruxsat berilmagan. Iltimos, Settings > Secrets panelidan API kalitini tekshiring.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "So‘rovlar limiti vaqtincha tugadi. Biroz kutib, qayta urinib ko‘ring.",
    };
  }
  if (raw.includes("404") || raw.includes("NOT_FOUND")) {
    return {
      status: 404,
      message: "Tanlangan AI modeli topilmadi. Iltimos, birozdan so‘ng qayta urining.",
    };
  }
  return {
    status: 500,
    message: "Javob olishda kutilmagan xatolik yuz berdi. Iltimos, qayta urinib ko‘ring.",
  };
}

async function streamGeminiResponse(
  res: Response,
  ai: GoogleGenAI,
  contents: Array<{ role: string; parts: Array<{ text: string }> }> | string,
  systemInstruction: string
) {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  let clientClosed = false;
  res.on("close", () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  try {
    const stream = await ai.models.generateContentStream({
      model: "gemini-4-hydrogen",
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    for await (const chunk of stream) {
      if (clientClosed) {
        break;
      }
      const chunkText = chunk.text;
      if (chunkText) {
        res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
      }
    }

    if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }
  } catch (err) {
    if (!clientClosed) {
      const mapped = mapGeminiErrorToUzbek(err);
      res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
      res.end();
    }
  }
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "OLAM AI" });
});

app.get("/robots.txt", (req, res) => {
  const baseUrl =
    process.env.APP_URL && process.env.APP_URL !== "MY_APP_URL"
      ? process.env.APP_URL.replace(/\/+$/, "")
      : `${req.protocol}://${req.get("host")}`;
  res.type("text/plain").send(`User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

app.get("/sitemap.xml", (req, res) => {
  const baseUrl =
    process.env.APP_URL && process.env.APP_URL !== "MY_APP_URL"
      ? process.env.APP_URL.replace(/\/+$/, "")
      : `${req.protocol}://${req.get("host")}`;
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${baseUrl}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`
  );
});

app.post("/api/chat", async (req: Request, res: Response) => {
  const { messages, mode } = req.body as {
    messages?: IncomingMessage[];
    mode?: AssistantMode;
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({
      error: "Xabarlar ro‘yxati bo‘sh bo‘lishi mumkin emas.",
    });
    return;
  }

  const sanitizedMessages = messages
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-30);

  if (sanitizedMessages.length === 0) {
    res.status(400).json({
      error: "Yaroqli xabar topilmadi.",
    });
    return;
  }

  const activeMode: AssistantMode =
    mode && mode in MODE_INSTRUCTIONS ? mode : "general";

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    const mapped = mapGeminiErrorToUzbek(err);
    res.status(mapped.status).json({ error: mapped.message });
    return;
  }

  const contents = sanitizedMessages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  await streamGeminiResponse(res, ai, contents, buildSystemInstruction(activeMode));
});

app.post("/api/code-helper", async (req: Request, res: Response) => {
  const { action, language, code, prompt } = req.body as {
    action?: CodeHelperAction;
    language?: string;
    code?: string;
    prompt?: string;
  };

  const validActions: CodeHelperAction[] = ["write", "explain", "debug", "improve"];
  const activeAction: CodeHelperAction =
    action && validActions.includes(action) ? action : "explain";
  const lang = typeof language === "string" && language.trim() ? language.trim() : "Python";
  const cleanCode = typeof code === "string" ? code.trim() : "";
  const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";

  if (!cleanCode && !cleanPrompt) {
    res.status(400).json({
      error: "Iltimos, kod yoki vazifa tavsifini kiriting.",
    });
    return;
  }

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    const mapped = mapGeminiErrorToUzbek(err);
    res.status(mapped.status).json({ error: mapped.message });
    return;
  }

  const actionPrompts: Record<CodeHelperAction, string> = {
    write: `Foydalanuvchi ${lang} tilida yangi kod yozib berishni so‘radi. Toza, ishlaydigan, zamonaviy kod yoz va muhim qismlarni o‘zbek tilida qisqacha tushuntir.`,
    explain: `Foydalanuvchining ${lang} kodini qator-ba-qator o‘zbek tilida sodda va tushunarli qilib izohla. Har bir mantiqiy blok yoki qator nima vazifa bajarishini aniq ko‘rsat.`,
    debug: `Foydalanuvchining ${lang} kodidagi sintaktik, mantiqiy yoki yashirin xatolarni top, har bir xatoning sababini o‘zbek tilida tushuntir va to‘liq tuzatilgan kodni taqdim et.`,
    improve: `Foydalanuvchining ${lang} kodini tahlil qil: samaradorlik, o‘qilishi, xavfsizlik va zamonaviy standartlar bo‘yicha takomillashtirish yo‘llarini ko‘rsat hamda yaxshilangan kod variantini yoz.`,
  };

  const userContent = [
    `Dasturlash tili: ${lang}`,
    cleanPrompt ? `Vazifa / izoh:\n${cleanPrompt}` : "",
    cleanCode ? `Kod:\n\`\`\`${lang.toLowerCase()}\n${cleanCode}\n\`\`\`` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const systemInstruction = [
    "Sen OLAM AI platformasining katta dasturiy ta’minot muhandisi va kod murabbiyisan.",
    "Barcha tushuntirishlarni sof o‘zbek tilida (lotin yozuvida) va aniq Markdown formatida yoz.",
    actionPrompts[activeAction],
  ].join("\n\n");

  await streamGeminiResponse(res, ai, userContent, systemInstruction);
});

app.post("/api/creative", async (req: Request, res: Response) => {
  const { tool, input, options } = req.body as {
    tool?: CreativeTool;
    input?: string;
    options?: Record<string, string>;
  };

  const validTools: CreativeTool[] = ["ideas", "story", "translate", "homework"];
  const activeTool: CreativeTool =
    tool && validTools.includes(tool) ? tool : "ideas";
  const cleanInput = typeof input === "string" ? input.trim() : "";

  if (!cleanInput) {
    res.status(400).json({
      error: "Iltimos, matn yoki topshiriq kiriting.",
    });
    return;
  }

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    const mapped = mapGeminiErrorToUzbek(err);
    res.status(mapped.status).json({ error: mapped.message });
    return;
  }

  const opts = options ?? {};
  let systemInstruction =
    "Sen OLAM AI Ijodiy Studiyasining aqlli yordamchisisan. Javoblarni sof o‘zbek tilida (lotin yozuvida) chiroyli Markdown formatida ber.";
  let promptText = cleanInput;

  if (activeTool === "ideas") {
    systemInstruction +=
      "\nFoydalanuvchi uchun yangi, amaliy va ilhomlantiruvchi g‘oyalarni tuzilgan ro‘yxat shaklida (nomi, qisqa tavsifi, amalga oshirish qadami) taqdim et.";
    promptText = `Yo‘nalish: ${opts.category || "Umumiy"}\nAuditoriya: ${opts.audience || "Yoshlar va keng omma"}\nMavzu / talab: ${cleanInput}`;
  } else if (activeTool === "story") {
    systemInstruction +=
      "\nBadiiy did bilan, jonli tasvirlar va ravon o‘zbek tilida hikoya yoki ijodiy matn yoz.";
    promptText = `Janr: ${opts.genre || "Ilhomlantiruvchi"}\nHajm: ${opts.length || "O‘rtacha"}\nMavzu / g‘oya: ${cleanInput}`;
  } else if (activeTool === "translate") {
    systemInstruction =
      "Sen OLAM AI professional tarjimonisan. Matnni asl ma’nosi, ohangi va uslubini saqlagan holda ravon tarjima qil. Avval to‘liq tarjimani ber, so‘ng kerak bo‘lsa 2-3 ta muhim ibora izohini o‘zbek tilida keltir.";
    promptText = `Manba tili: ${opts.sourceLang || "Avtomatik aniqlash"}\nMaqsad tili: ${opts.targetLang || "Ingliz tili"}\nUslub: ${opts.tone || "Tabiiy"}\n\nMatn:\n${cleanInput}`;
  } else if (activeTool === "homework") {
    systemInstruction +=
      "\nSen maktab o‘quvchilariga yordam beruvchi mehribon ustozsan. Vazifani shunchaki tayyor javob berib qo‘ymasdan, bosqichma-bosqich yechimini sodda tushuntir va oxirida yakuniy xulosani ko‘rsat.";
    promptText = `Fan: ${opts.subject || "Umumiy fan"}\nSinf / daraja: ${opts.grade || "O‘rta maktab"}\nTopshiriq:\n${cleanInput}`;
  }

  await streamGeminiResponse(res, ai, promptText, systemInstruction);
});

app.post("/api/evaluate-exercise", async (req: Request, res: Response) => {
  const { lessonTitle, language, taskPrompt, userCode } = req.body as {
    lessonTitle?: string;
    language?: string;
    taskPrompt?: string;
    userCode?: string;
  };

  if (!userCode || !userCode.trim()) {
    res.status(400).json({
      error: "Tekshirish uchun kod yozing.",
    });
    return;
  }

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    const mapped = mapGeminiErrorToUzbek(err);
    res.status(mapped.status).json({ error: mapped.message });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Dars: ${lessonTitle || "Dasturlash mashqi"}\nTil: ${language || "Python"}\nMashq sharti: ${taskPrompt || ""}\n\nTalabaning kodi:\n${userCode}`,
      config: {
        systemInstruction:
          "Sen OLAM AI dasturlash maktabining ustozisan. Talabaning kodini mashq shartiga mosligini tekshir. O‘zbek tilida (lotin yozuvida) qisqa, do‘stona va aniq fikr bildir. Agar kod topshiriq talabini bajarsa passed=true qil, aks holda passed=false qilib xatosini tushuntir.",
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passed: {
              type: Type.BOOLEAN,
              description: "Whether the student code correctly solves the exercise.",
            },
            feedback: {
              type: Type.STRING,
              description: "Clear, encouraging feedback in Uzbek explaining what works or what needs fixing.",
            },
            improvedCode: {
              type: Type.STRING,
              description: "Clean reference or improved version of the code.",
            },
          },
          required: ["passed", "feedback", "improvedCode"],
        },
      },
    });

    const rawText = (response.text ?? "{}")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");

    const parsed = JSON.parse(rawText) as {
      passed?: boolean;
      feedback?: string;
      improvedCode?: string;
    };

    res.json({
      passed: Boolean(parsed.passed),
      feedback:
        parsed.feedback ||
        "Kodingiz tekshirildi. Natijani ko‘rib chiqing.",
      improvedCode: parsed.improvedCode || userCode,
    });
  } catch (err) {
    console.error("evaluate-exercise error:", err);
    const mapped = mapGeminiErrorToUzbek(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`OLAM AI server http://localhost:${PORT} da ishlamoqda`);
  });
}

startServer();
