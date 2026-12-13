import { Course } from "../types/chat";

export const COURSES: Course[] = [
  {
    id: "python",
    title: "Python Dasturlash",
    subtitle: "Eng mashhur va o‘rganishga qulay dasturlash tilini noldan boshlang.",
    language: "Python",
    levelRange: "Boshlang‘ich — Ilg‘or",
    lessons: [
      {
        id: "py-1",
        courseId: "python",
        title: "O‘zgaruvchilar va Ma’lumot turlari",
        level: "Boshlang‘ich",
        durationMinutes: 10,
        xpReward: 40,
        summary:
          "Python’da ma’lumotlarni saqlash, matn (str), son (int/float) va mantiqiy (bool) turlar bilan ishlash.",
        theoryMarkdown:
          "Python’da **o‘zgaruvchi** — bu ma’lumotni xotirada saqlash uchun nomlangan quti. O‘zgaruvchi yaratish uchun `=` belgisidan foydalaniladi.\n\n### Asosiy ma’lumot turlari:\n- **str (Matn):** Qo‘shtirnoq ichida yoziladi, masalan `\"OLAM AI\"`\n- **int (Butun son):** Masalan `2026`, `15`\n- **float (O‘nlik son):** Masalan `3.14`, `99.5`\n- **bool (Mantiqiy):** Faqat `True` yoki `False`\n\n`f-string` yordamida matn ichiga o‘zgaruvchilarni osongina joylashtirish mumkin: `f\"Salom, {ism}!\"`",
        codeExample:
          "ism = \"Dilshod\"\nyosh = 18\nbaho = 4.9\ntalaba_mi = True\n\nprint(f\"Salom, {ism}! Yoshingiz: {yosh}, O‘rtacha ball: {baho}\")",
        codeLanguage: "python",
        exercise: {
          title: "Shaxsiy tanishtiruv dasturi",
          description:
            "`shahar` va `yil` nomli ikkita o‘zgaruvchi yarating hamda `print()` orqali ularni ekranga chiqaring.",
          starterCode:
            "shahar = \"Toshkent\"\nyil = 2026\n\n# Quyida print() funksiyasini yozing\n",
          hint: "`print(f\"{shahar} - {yil}\")` ko‘rinishida yozishingiz mumkin.",
        },
        quiz: [
          {
            id: "py-1-q1",
            question: "Python’da matnli ma’lumot turi qanday nomlanadi?",
            options: ["int", "str", "bool", "float"],
            correctIndex: 1,
            explanation:
              "Python’da matnlar string qisqartmasi — `str` turiga kiradi.",
          },
          {
            id: "py-1-q2",
            question: "`narx = 12.5` o‘zgaruvchisining turi qaysi?",
            options: ["int", "str", "float", "list"],
            correctIndex: 2,
            explanation: "Kasr (o‘nlik) sonlar `float` turida saqlanadi.",
          },
          {
            id: "py-1-q3",
            question: "F-string yozish uchun qo‘shtirnoq oldiga qaysi harf qo‘yiladi?",
            options: ["s", "p", "f", "v"],
            correctIndex: 2,
            explanation:
              "`f\"Matn {ozgaruvchi}\"` ko‘rinishida `f` harfi ishlatiladi.",
          },
        ],
      },
      {
        id: "py-2",
        courseId: "python",
        title: "Shart operatorlari va Sikllar",
        level: "O‘rta",
        durationMinutes: 14,
        xpReward: 55,
        summary:
          "`if / elif / else` shartlari hamda `for` va `while` sikllari yordamida aqlli mantiq tuzish.",
        theoryMarkdown:
          "Dastur turli holatlarda turlicha qaror qabul qilishi uchun **shart operatorlari** kerak bo‘ladi. Python’da kod bloklari 4 ta bo‘sh joy (indentation) bilan ajratiladi.\n\n### Sikllar:\n- **for sikli:** Ro‘yxat yoki ma’lum oraliq (`range`) bo‘ylab takrorlaydi.\n- **while sikli:** Shart rost (`True`) bo‘lib turguncha ishlaydi.",
        codeExample:
          "ball = 88\n\nif ball >= 90:\n    print(\"A’lo natija!\")\nelif ball >= 70:\n    print(\"Yaxshi natija!\")\nelse:\n    print(\"Yana mashq qiling.\")\n\nfor son in range(1, 4):\n    print(f\"Qadam: {son}\")",
        codeLanguage: "python",
        exercise: {
          title: "Juft sonlarni chiqarish",
          description:
            "`for` sikli va `if` shartidan foydalanib, 1 dan 10 gacha bo‘lgan juft sonlarni `print()` qiling.",
          starterCode:
            "for son in range(1, 11):\n    # Agar son 2 ga qoldiqsiz bo‘linsa, ekranga chiqaring\n    pass\n",
          hint: "`if son % 2 == 0:` shartidan foydalaning.",
        },
        quiz: [
          {
            id: "py-2-q1",
            question: "`range(1, 5)` qaysi sonlarni hosil qiladi?",
            options: ["1, 2, 3, 4, 5", "1, 2, 3, 4", "0, 1, 2, 3, 4", "2, 3, 4, 5"],
            correctIndex: 1,
            explanation:
              "`range(start, stop)` oxirgi `stop` qiymatini kiritmaydi, shuning uchun 1 dan 4 gacha chiqadi.",
          },
          {
            id: "py-2-q2",
            question: "Qo‘shimcha shart qo‘shish uchun qaysi kalit so‘z ishlatiladi?",
            options: ["elseif", "elif", "when", "orif"],
            correctIndex: 1,
            explanation: "Python’da `else if` o‘rniga qisqa `elif` yoziladi.",
          },
        ],
      },
      {
        id: "py-3",
        courseId: "python",
        title: "Funksiyalar va Ro‘yxatlar (List Comprehension)",
        level: "Ilg‘or",
        durationMinutes: 16,
        xpReward: 70,
        summary:
          "Qayta ishlatiladigan `def` funksiyalar, parametrlar va ixcham `list comprehension` texnikasi.",
        theoryMarkdown:
          "**Funksiya** — bu ma’lum bir vazifani bajaruvchi qayta ishlatiladigan kod bloki. `def` kalit so‘zi bilan e’lon qilinadi va `return` orqali natija qaytaradi.\n\n**List Comprehension** esa bitta qatorda yangi ro‘yxat yaratishning Python’ga xos tezkor usulidir.",
        codeExample:
          "def kvadratlar_ol(sonlar: list[int]) -> list[int]:\n    return [x ** 2 for x in sonlar if x > 0]\n\nnatija = kvadratlar_ol([-2, 3, 4, 5])\nprint(natija)  # [9, 16, 25]",
        codeLanguage: "python",
        exercise: {
          title: "O‘rtacha qiymat funksiyasi",
          description:
            "`ortacha(sonlar)` nomli funksiya yozing — u ro‘yxat qabul qilib, uning o‘rtacha qiymatini `return` qilsin.",
          starterCode:
            "def ortacha(sonlar):\n    # sum() va len() funksiyalaridan foydalanishingiz mumkin\n    pass\n\nprint(ortacha([10, 20, 30]))\n",
          hint: "`return sum(sonlar) / len(sonlar)` qatorini yozing.",
        },
        quiz: [
          {
            id: "py-3-q1",
            question: "Funksiyadan qiymat qaytarish uchun qaysi kalit so‘z kerak?",
            options: ["send", "output", "return", "yield_back"],
            correctIndex: 2,
            explanation: "`return` funksiyaning hisoblangan natijasini tashqariga qaytaradi.",
          },
          {
            id: "py-3-q2",
            question: "`[x * 2 for x in [1, 2, 3]]` natijasi nima bo‘ladi?",
            options: ["[2, 4, 6]", "[1, 4, 9]", "[1, 2, 3]", "6"],
            correctIndex: 0,
            explanation: "Har bir element 2 ga ko‘paytiriladi: `[2, 4, 6]`.",
          },
        ],
      },
    ],
  },
  {
    id: "javascript",
    title: "JavaScript Zamonaviy",
    subtitle: "Veb-ilovalarni jonlantirish, DOM va asinxron dasturlash asoslari.",
    language: "JavaScript",
    levelRange: "Boshlang‘ich — Ilg‘or",
    lessons: [
      {
        id: "js-1",
        courseId: "javascript",
        title: "let, const va Arrow Funksiyalar",
        level: "Boshlang‘ich",
        durationMinutes: 12,
        xpReward: 45,
        summary:
          "Zamonaviy ES6+ sintaksisi: o‘zgarmas `const`, o‘zgaruvchan `let` va qisqa arrow funksiyalar.",
        theoryMarkdown:
          "Zamonaviy JavaScript’da `var` o‘rniga **`const`** va **`let`** ishlatiladi.\n- `const` — qiymati qayta tayinlanmaydigan o‘zgaruvchi.\n- `let` — keyinchalik qiymati o‘zgarishi mumkin bo‘lgan o‘zgaruvchi.\n\n**Arrow funksiya (`=>`)** funksiyalarni ixcham va zamonaviy tarzda yozish imkonini beradi.",
        codeExample:
          "const platforma = \"OLAM AI\";\nlet darsSoni = 1;\n\nconst salomBer = (ism) => `Xush kelibsiz, ${ism}! ${platforma} bilan o‘rganing.`;\n\nconsole.log(salomBer(\"Aziza\"));",
        codeLanguage: "javascript",
        exercise: {
          title: "Qo‘shish arrow funksiyasi",
          description:
            "`qoshish` nomli arrow funksiya yarating, u `a` va `b` parametrlarini olib yig‘indisini qaytarsin.",
          starterCode:
            "// qoshish nomli arrow funksiya yozing\nconst qoshish = (a, b) => {\n  \n};\n\nconsole.log(qoshish(7, 8));\n",
          hint: "`return a + b;` yoki qisqa `const qoshish = (a, b) => a + b;` yozing.",
        },
        quiz: [
          {
            id: "js-1-q1",
            question:
              "Qayta qiymat berib bo‘lmaydigan o‘zgaruvchi qaysi kalit so‘z bilan e’lon qilinadi?",
            options: ["let", "var", "const", "static"],
            correctIndex: 2,
            explanation:
              "`const` bilan e’lon qilingan o‘zgaruvchiga qayta qiymat tayinlab bo‘lmaydi.",
          },
          {
            id: "js-1-q2",
            question: "Template literal (shablon matn) uchun qaysi belgi ishlatiladi?",
            options: ["'", '"', "` (backtick)", "#"],
            correctIndex: 2,
            explanation: "Backtick (`) ichida ${...} orqali o‘zgaruvchi joylanadi.",
          },
        ],
      },
      {
        id: "js-2",
        courseId: "javascript",
        title: "Massiv metodlari: map, filter, reduce",
        level: "O‘rta",
        durationMinutes: 15,
        xpReward: 60,
        summary:
          "Ma’lumotlarni sikl yozmasdan qayta ishlash: `map`, `filter` va `reduce` usullari.",
        theoryMarkdown:
          "JavaScript’da massivlar (arrays) bilan ishlashning eng kuchli usullari:\n- **`map()`** — har bir elementni o‘zgartirib yangi massiv qaytaradi.\n- **`filter()`** — shartga mos elementlarni ajratib oladi.\n- **`reduce()`** — barcha elementlarni bitta yakuniy qiymatga jamlaydi.",
        codeExample:
          "const ballar = [65, 92, 78, 95, 50];\n\nconst yuqoriBallar = ballar.filter((b) => b >= 80);\nconst foizlar = yuqoriBallar.map((b) => `${b}%`);\n\nconsole.log(foizlar); // [\"92%\", \"95%\"]",
        codeLanguage: "javascript",
        exercise: {
          title: "Mahsulotlarni saralash",
          description:
            "`narxlar = [120, 45, 200, 30]` massividan 50 dan katta narxlarni `filter()` yordamida ajratib oling.",
          starterCode:
            "const narxlar = [120, 45, 200, 30];\nconst qimmatlar = narxlar.filter(/* shartni yozing */);\nconsole.log(qimmatlar);\n",
          hint: "`narxlar.filter((n) => n > 50)` deb yozing.",
        },
        quiz: [
          {
            id: "js-2-q1",
            question:
              "Massivdagi har bir elementni o‘zgartirib yangi massiv yaratadigan metod qaysi?",
            options: ["forEach", "map", "find", "push"],
            correctIndex: 1,
            explanation: "`map()` har bir elementga funksiya qo‘llab yangi massiv qaytaradi.",
          },
          {
            id: "js-2-q2",
            question: "`[1, 2, 3, 4].filter(x => x > 2)` natijasi qanday?",
            options: ["[3, 4]", "[1, 2]", "true", "[2, 3, 4]"],
            correctIndex: 0,
            explanation: "2 dan katta elementlar faqat 3 va 4.",
          },
        ],
      },
      {
        id: "js-3",
        courseId: "javascript",
        title: "Async/Await va Fetch API",
        level: "Ilg‘or",
        durationMinutes: 16,
        xpReward: 75,
        summary:
          "Serverdan ma’lumot olish, `Promise`, `async/await` va `try/catch` bilan xatolarni boshqarish.",
        theoryMarkdown:
          "Internetdan ma’lumot olish vaqt talab qiladi, shuning uchun JavaScript **asinxron** ishlaydi. `async/await` asinxron kodni oddiy ketma-ket kod kabi o‘qishli qiladi.\n\nHar doim `try { ... } catch (err) { ... }` bloki orqali tarmoq xatolarini tutib oling.",
        codeExample:
          "async function malumotOlish(url) {\n  try {\n    const javob = await fetch(url);\n    if (!javob.ok) throw new Error(\"Server xatosi\");\n    const data = await javob.json();\n    return data;\n  } catch (xato) {\n    console.error(\"Xatolik:\", xato.message);\n  }\n}",
        codeLanguage: "javascript",
        exercise: {
          title: "Asinxron funksiya yozish",
          description:
            "`async` funksiya yarating, `await` bilan `fetch('/api/health')` so‘rovini yuboring va JSON javobni qaytaring.",
          starterCode:
            "async function holatniTekshir() {\n  // try/catch va fetch() dan foydalaning\n}\n",
          hint: "`const res = await fetch('/api/health'); return await res.json();`",
        },
        quiz: [
          {
            id: "js-3-q1",
            question: "`await` kalit so‘zi faqat qanday funksiya ichida ishlaydi?",
            options: ["static", "async", "arrow", "void"],
            correctIndex: 1,
            explanation: "`await` faqat `async` sifatida belgilangan funksiya ichida ishlaydi.",
          },
          {
            id: "js-3-q2",
            question: "Asinxron xatolarni ushlash uchun qaysi konstruksiya ishlatiladi?",
            options: ["if / else", "try / catch", "for / in", "switch"],
            correctIndex: 1,
            explanation: "`try / catch` bloklari `await` paytida yuz bergan xatolarni ushlaydi.",
          },
        ],
      },
    ],
  },
  {
    id: "html-css",
    title: "HTML va CSS Veb-Dizayn",
    subtitle: "Semantik tuzilma, zamonaviy Flexbox, Grid va responsiv dizayn san’ati.",
    language: "HTML/CSS",
    levelRange: "Boshlang‘ich — Ilg‘or",
    lessons: [
      {
        id: "hc-1",
        courseId: "html-css",
        title: "Semantik HTML5 tuzilmasi",
        level: "Boshlang‘ich",
        durationMinutes: 10,
        xpReward: 40,
        summary:
          "Veb-sahifaning to‘g‘ri skeleti: `<header>`, `<main>`, `<section>`, `<article>` va `<footer>`.",
        theoryMarkdown:
          "Har doim oddiy `<div>` o‘rniga ma’noli (semantik) HTML teglaridan foydalaning. Bu qidiruv tizimlari (SEO) va ekran o‘quvchilar uchun juda muhim.\n\n- **`<header>`** — yuqori menyu va brend qismi\n- **`<main>`** — sahifaning asosiy mazmuni\n- **`<section>`** — mantiqiy bo‘lim\n- **`<footer>`** — pastki ma’lumot qismi",
        codeExample:
          "<header>\n  <h1>OLAM AI</h1>\n  <nav>\n    <a href=\"#kurslar\">Kurslar</a>\n  </nav>\n</header>\n<main>\n  <section>\n    <h2>Kelajak kasblari</h2>\n    <p>Zamonaviy texnologiyalarni o‘rganing.</p>\n  </section>\n</main>",
        codeLanguage: "html",
        exercise: {
          title: "Profil kartochkasi HTML tuzilmasi",
          description:
            "`<article>` tegi ichida sarlavha (`<h2>`) va qisqa tavsif (`<p>`) yozing.",
          starterCode:
            "<article>\n  <!-- Bu yerga h2 va p teglarini qo‘shing -->\n</article>\n",
          hint: "`<h2>Ism Familiya</h2><p>Veb-dasturchi</p>` ko‘rinishida yozing.",
        },
        quiz: [
          {
            id: "hc-1-q1",
            question: "Sahifaning asosiy mazmuni qaysi teg ichiga joylashtiriladi?",
            options: ["<head>", "<main>", "<nav>", "<aside>"],
            correctIndex: 1,
            explanation: "`<main>` tegi hujjatning asosiy kontentini bildiradi.",
          },
          {
            id: "hc-1-q2",
            question: "Havola yaratish uchun qaysi teg ishlatiladi?",
            options: ["<link>", "<a>", "<href>", "<url>"],
            correctIndex: 1,
            explanation: "`<a href=\"...\">` tegi bosiladigan havola yaratadi.",
          },
        ],
      },
      {
        id: "hc-2",
        courseId: "html-css",
        title: "CSS Flexbox va Grid bilan joylashtirish",
        level: "O‘rta",
        durationMinutes: 14,
        xpReward: 55,
        summary:
          "Elementlarni markazlash, teng taqsimlash va har qanday ekranga moslashuvchi panjara (Grid) yaratish.",
        theoryMarkdown:
          "**Flexbox** bir o‘lchovli (qator yoki ustun) joylashuv uchun qulay, **CSS Grid** esa ikki o‘lchovli (qator va ustunlar birga) murakkab maketlar uchun yaratilgan.\n\n`gap` xossasi elementlar orasiga toza masofa qo‘yishning eng yaxshi usulidir.",
        codeExample:
          ".kartochkalar {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 16px;\n}\n\n.markaz {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}",
        codeLanguage: "css",
        exercise: {
          title: "Flexbox markazlashtirish",
          description:
            "`.konteiner` klassini `display: flex` qilib, ichidagi elementlarni gorizontal va vertikal markazga keltiring.",
          starterCode:
            ".konteiner {\n  height: 200px;\n  /* Flexbox xossalarini yozing */\n}\n",
          hint: "`display: flex; justify-content: center; align-items: center;` yozing.",
        },
        quiz: [
          {
            id: "hc-2-q1",
            question:
              "Flexbox’da elementlarni vertikal (ko‘ndalang) o‘q bo‘yicha markazlash uchun qaysi xossa ishlatiladi?",
            options: ["justify-content", "align-items", "flex-wrap", "gap"],
            correctIndex: 1,
            explanation: "`align-items: center` ko‘ndalang o‘q bo‘yicha markazlaydi.",
          },
          {
            id: "hc-2-q2",
            question:
              "Elementlar orasiga masofa berish uchun qaysi CSS xossasi eng qulay?",
            options: ["spacing", "gap", "inner-space", "float"],
            correctIndex: 1,
            explanation: "`gap` Flexbox va Grid’da elementlar orasini aniq ajratadi.",
          },
        ],
      },
    ],
  },
  {
    id: "typescript",
    title: "TypeScript va Algoritmlar",
    subtitle: "Kuchli tiplash, interfeyslar va samarali algoritmik fikrlash.",
    language: "TypeScript",
    levelRange: "O‘rta — Ilg‘or",
    lessons: [
      {
        id: "ts-1",
        courseId: "typescript",
        title: "Interfeyslar va Xavfsiz Tiplar",
        level: "O‘rta",
        durationMinutes: 14,
        xpReward: 60,
        summary:
          "Katta loyihalarda xatolarni kod ishga tushmasdan oldin topish uchun `interface` va `type` tizimi.",
        theoryMarkdown:
          "TypeScript JavaScript ustiga **statik tiplar** qo‘shadi. `interface` yordamida obyekt qanday maydonlarga ega bo‘lishini oldindan qat’iy belgilaysiz.",
        codeExample:
          "interface Talaba {\n  id: string;\n  ism: string;\n  ball: number;\n}\n\nfunction tabriklash(talaba: Talaba): string {\n  return `Barakalla, ${talaba.ism}! Sizda ${talaba.ball} ball bor.`;\n}",
        codeLanguage: "typescript",
        exercise: {
          title: "Kurs interfeysi yaratish",
          description:
            "`Kurs` nomli `interface` yarating: unda `nomi: string` va `darslarSoni: number` maydonlari bo‘lsin.",
          starterCode:
            "// Kurs interfeysini yozing\ninterface Kurs {\n  \n}\n",
          hint: "`nomi: string; darslarSoni: number;` maydonlarini kiriting.",
        },
        quiz: [
          {
            id: "ts-1-q1",
            question: "TypeScript tiplari qachon tekshiriladi?",
            options: [
              "Faqat foydalanuvchi tugmani bosganda",
              "Kompilyatsiya (yozish) vaqtida",
              "Faqat server o‘chib qolganda",
              "Hech qachon",
            ],
            correctIndex: 1,
            explanation:
              "TypeScript kodni JavaScript’ga o‘girish (kompilyatsiya) bosqichida xatolarni topadi.",
          },
        ],
      },
    ],
  },
];
