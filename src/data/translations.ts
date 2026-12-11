export type Language = 'uz' | 'en' | 'ru';

export interface SkillItem {
  name: string;
  percent: number;
  level: string;
}

export interface SkillCategory {
  key: string;
  title: string;
  items: SkillItem[];
}

export interface TimelineItem {
  step: string;
  year: string;
  title: string;
  institution: string;
  status: string;
  isActive?: boolean;
  description: string;
  skills: string[];
}

export interface Translations {
  nav: {
    about: string;
    roadmap: string;
    skills: string;
    projects: string;
    contact: string;
  };
  hero: {
    greeting: string;
    role: string;
    bio: string;
    studyLabel: string;
    studyValue: string;
    focusLabel: string;
    focusValue: string;
    locationLabel: string;
    locationValue: string;
    btnProjects: string;
    btnContact: string;
  };
  about: {
    sectionTag: string;
    title: string;
    subtitle: string;
    bio: string;
    timeline: TimelineItem[];
  };
  skills: {
    sectionTag: string;
    title: string;
    subtitle: string;
    categories: SkillCategory[];
  };
  projects: {
    sectionTag: string;
    title: string;
    subtitle: string;
    dailyPlannerTagline: string;
    dailyPlannerDesc: string;
    tabs: {
      tasks: string;
      calendar: string;
      pomodoro: string;
      heatmap: string;
    };
    downloadApk: string;
    downloadSub: string;
    downloading: string;
    architectureBtn: string;
    githubBtn: string;
    archTitle: string;
    archLayers: {
      title: string;
      tech: string;
      desc: string;
    }[];
  };
  contact: {
    sectionTag: string;
    title: string;
    subtitle: string;
    copied: string;
    copy: string;
    quickMsg: string;
    sendTelegram: string;
  };
  footer: {
    cliLine: string;
    tashkent: string;
    top: string;
  };
}

export const translations: Record<Language, Translations> = {
  uz: {
    nav: {
      about: 'men haqimda',
      roadmap: 'tajriba yo\'li',
      skills: 'ko\'nikmalar',
      projects: 'loyihalar',
      contact: 'aloqa',
    },
    hero: {
      greeting: 'salom, mehmon. mening portfolio saytimga xush kelibsiz.',
      role: 'c#_fullstack_engineer_',
      bio: 'Men C# .NET 10, .NET MAUI mobil tizimlari va Clean Architecture asosida ishonchli va qulay dasturiy mahsulotlar yaratishni o\'rganaman va amaliyotda qo\'llayman.',
      studyLabel: 'ta\'lim',
      studyValue: 'PDP Universiteti — 2-kurs (Dasturiy ta\'minot muhandisligi)',
      focusLabel: 'yo\'nalish',
      focusValue: 'C# • .NET 10 • MAUI • Fullstack • Clean Architecture',
      locationLabel: 'manzil',
      locationValue: 'Toshkent, O\'zbekiston',
      btnProjects: 'Loyihalarim',
      btnContact: 'Bog\'lanish',
    },
    about: {
      sectionTag: '# about & roadmap',
      title: 'Ta\'lim va Rivojlanish Xaritasi',
      subtitle: 'Boshlang\'ich qadamlardan zamonaviy C# .NET ekotizimigacha bo\'lgan muhandislik bosqichlari:',
      bio: 'Dasturchi muhandis. PDP Universiteti 2-kurs talabasi, C# va .NET ekotizimi bo\'yicha chuqur ixtisoslashgan. Nazariya va amaliyot uyg\'unligi orqali toza kod va barqaror arxitekturaviy yechimlar yaratish — mening bosh mezonim.',
      timeline: [
        {
          step: '01',
          year: '2024 — 2025',
          title: 'Frontend Dasturlash Asoslari & Amaliyot',
          institution: 'Frontend Course & Amaliy Loyihalar',
          status: 'Boshlang\'ich Poya',
          description: 'HTML5, CSS3, JavaScript ES6+, React ekotizimi, moslashuvchan va chiroyli veb-interfeyslar yaratish amaliyoti. DOM arxitekturasi va asinxron so\'rovlar.',
          skills: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React', 'Git'],
        },
        {
          step: '02',
          year: '2025 — 2026',
          title: 'PDP Universiteti — 1-kurs Foundation',
          institution: 'PDP University (Toshkent)',
          status: 'Tizimli Dasturlash',
          description: 'Web development, Algoritmlar va ma\'lumotlar tuzilmasi, Python dasturlash, Node.js va Express.js Fullstack tizimlar, REST API va relyatsion ma\'lumotlar bazalari.',
          skills: ['Python', 'Node.js', 'Express.js', 'PostgreSQL', 'REST API', 'Algorithms'],
        },
        {
          step: '03',
          year: '2026 — 2027',
          title: 'PDP Universiteti — 2-kurs C# Yo\'nalishi',
          institution: 'PDP University (Toshkent)',
          status: 'Hozirgi Bosqich • Professional Chuqurlashuv',
          isActive: true,
          description: 'Software Development & Programming, C# .NET 10, .NET MAUI kross-platform mobil tizimlari, OOP andozalari, Clean Architecture, SQLite lokal xotira va amaliy mobil ilovalar.',
          skills: ['C#', '.NET 10', '.NET MAUI', 'Clean Architecture', 'SQLite', 'MVVM', 'Android Native'],
        },
      ],
    },
    skills: {
      sectionTag: '# skills & proficiency',
      title: 'Texnik Ko\'nikmalar va Darajalar',
      subtitle: 'Har bir texnologiya bo\'yicha amaliy daraja va bilim ko\'rsatkichi:',
      categories: [
        {
          key: 'backend',
          title: 'backend & programming',
          items: [
            { name: 'C# (.NET 10)', percent: 95, level: 'Ilg\'or • 95%' },
            { name: 'SQLite', percent: 92, level: 'Ilg\'or • 92%' },
            { name: 'REST API & JSON', percent: 90, level: 'Ilg\'or • 90%' },
            { name: 'ASP.NET Core', percent: 82, level: 'Yaxshi • 82%' },
            { name: 'Python', percent: 80, level: 'Yaxshi • 80%' },
            { name: 'Node.js / Express', percent: 78, level: 'Yaxshi • 78%' },
            { name: 'PostgreSQL', percent: 76, level: 'Amaliy • 76%' },
          ],
        },
        {
          key: 'mobile',
          title: 'mobile systems',
          items: [
            { name: '.NET MAUI', percent: 94, level: 'Ilg\'or • 94%' },
            { name: 'Android Native APK (Signed)', percent: 92, level: 'Ilg\'or • 92%' },
            { name: 'MVVM Architecture', percent: 90, level: 'Ilg\'or • 90%' },
            { name: 'Android 14+ Notifications', percent: 88, level: 'Ilg\'or • 88%' },
            { name: 'Local Cache & Storage (SQLite)', percent: 92, level: 'Ilg\'or • 92%' },
          ],
        },
        {
          key: 'frontend',
          title: 'frontend & web',
          items: [
            { name: 'HTML5 & CSS3', percent: 95, level: 'Ilg\'or • 95%' },
            { name: 'Tailwind CSS', percent: 92, level: 'Ilg\'or • 92%' },
            { name: 'JavaScript (ES6+)', percent: 90, level: 'Ilg\'or • 90%' },
            { name: 'React.js', percent: 84, level: 'Yaxshi • 84%' },
            { name: 'TypeScript', percent: 80, level: 'Yaxshi • 80%' },
          ],
        },
        {
          key: 'devops',
          title: 'devops & engineering tools',
          items: [
            { name: 'Git & GitHub', percent: 90, level: 'Ilg\'or • 90%' },
            { name: 'Postman', percent: 85, level: 'Yaxshi • 85%' },
            { name: 'Linux / Bash', percent: 75, level: 'Amaliy • 75%' },
            { name: 'Docker', percent: 68, level: 'Boshlang\'ich • 68%' },
            { name: 'Nginx', percent: 65, level: 'Boshlang\'ich • 65%' },
          ],
        },
      ],
    },
    projects: {
      sectionTag: '# projects',
      title: 'Loyihalarim',
      subtitle: 'O\'rgangan bilimlarimni amaliyotda qo\'llash maqsadida yaratilgan loyihalar.',
      dailyPlannerTagline: 'C# .NET 10 MAUI & MVVM asosidagi kundalik rejalashtirish va tahlil ilovasi',
      dailyPlannerDesc: 'Full AOT + R8 bilan tezlashtirilgan, nativ Android AlarmManager (SetAlarmClock) eslatma dvigateli, 42 katakli oylik taqvim, Tahlil grafiklari, 35 kunlik heatmap, Pomodoro fokus taymeri va SQLite (WAL) asosidagi oflayn mobil ilova.',
      tabs: {
        tasks: 'Rejalar',
        calendar: 'Oylik Taqvim',
        pomodoro: 'Pomodoro',
        heatmap: 'Tahlil',
      },
      downloadApk: 'DailyPlanner.apk Yuklab Olish',
      downloadSub: 'v2.1.0 Signed APK • 40.63 MB',
      downloading: 'APK Yuklanmoqda...',
      architectureBtn: '📐 Arxitektura Qatlamlari',
      githubBtn: 'GitHub Repozitoriy',
      archTitle: 'DailyPlanner v2.1.0 Qatlamlar Arxitekturasi',
      archLayers: [
        {
          title: '1. Presentation Layer (Views, Drawables & ViewModels)',
          tech: '.NET 10 MAUI • XAML SourceGen • Toolkit.Mvvm',
          desc: 'Singleton tab sahifalar, in-place yangilanuvchi 42 katakli taqvim va 35 kunlik heatmap, subset Lucide shrift ikonkalari va GraphicsView grafiklari.',
        },
        {
          title: '2. Core Domain Layer (Models & Helpers)',
          tech: 'Pure C# .NET 10',
          desc: 'PlanTask, TaskOccurrence, Habit, AnalyticsModels, RecurrenceHelper va o\'zbekcha tabiiy matn tahlilchisi (NaturalInputParser).',
        },
        {
          title: '3. Infrastructure Layer (SQLite WAL & Native Android)',
          tech: 'SQLite WAL • Native AlarmManager • Full AOT + R8',
          desc: 'DatabaseContext (schema v3 fast-path), Repository qatlami, Doze-exempt SetAlarmClock dvigateli va Boot/Timezone tiklash receiverlari.',
        },
      ],
    },
    contact: {
      sectionTag: '# contact',
      title: 'Bog\'lanish',
      subtitle: 'Loyiha, amaliyot yoki hamkorlik bo\'yicha xabar qoldiring.',
      copied: 'Nusxalandi!',
      copy: 'Nusxa olish',
      quickMsg: 'Birgalikda yuqori samarali dasturiy yechimlar yarataylik!',
      sendTelegram: 'Telegramda Yozish',
    },
    footer: {
      cliLine: '$ deployed with docker • vite • tls — © 2026 nurdinjonov',
      tashkent: 'Toshkent',
      top: '^ tepaga',
    },
  },
  en: {
    nav: {
      about: 'about',
      roadmap: 'roadmap',
      skills: 'skills',
      projects: 'projects',
      contact: 'contact',
    },
    hero: {
      greeting: 'hello, guest. welcome to my portfolio website.',
      role: 'c#_fullstack_engineer_',
      bio: 'I build reliable cross-platform mobile apps with C# .NET 10 & MAUI, and fullstack web applications using clean architecture.',
      studyLabel: 'study',
      studyValue: 'PDP University — 2nd year (Software Development & Programming)',
      focusLabel: 'focus',
      focusValue: 'C# • .NET 10 • MAUI • Fullstack • Clean Architecture',
      locationLabel: 'location',
      locationValue: 'Tashkent, Uzbekistan',
      btnProjects: 'Featured Projects',
      btnContact: 'Get in Touch',
    },
    about: {
      sectionTag: '# about & roadmap',
      title: 'Education & Engineering Roadmap',
      subtitle: 'From foundational programming blocks to advanced C# .NET mobile engineering:',
      bio: 'Software engineer. 2nd-year student at PDP University, specializing in C# and the .NET ecosystem. I bridge academic computer science principles with production-ready software engineering, focusing on clean code, performance, and solid architectures.',
      timeline: [
        {
          step: '01',
          year: '2024 — 2025',
          title: 'Frontend Development & Core Foundations',
          institution: 'Frontend Course & Hands-on Projects',
          status: 'Foundation Roots',
          description: 'HTML5, CSS3, modern JavaScript ES6+, React ecosystem, asynchronous APIs, responsive web interfaces, and modern layout principles.',
          skills: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React', 'Git'],
        },
        {
          step: '02',
          year: '2025 — 2026',
          title: 'PDP University — 1st Year Foundation',
          institution: 'PDP University (Tashkent)',
          status: 'Systems Foundations',
          description: 'Web development, Algorithms & Data Structures, Python programming, Node.js and Express.js Fullstack backends, REST APIs and relational databases.',
          skills: ['Python', 'Node.js', 'Express.js', 'PostgreSQL', 'REST API', 'Algorithms'],
        },
        {
          step: '03',
          year: '2026 — 2027',
          title: 'PDP University — 2nd Year (C# Specialization)',
          institution: 'PDP University (Tashkent)',
          status: 'Active Stage • Advanced C# & Mobile Systems',
          isActive: true,
          description: 'Software Development & Programming, C# .NET 10, .NET MAUI mobile systems, OOP principles, Clean Architecture, SQLite local persistence, and Android apps.',
          skills: ['C#', '.NET 10', '.NET MAUI', 'Clean Architecture', 'SQLite', 'MVVM', 'Android Native'],
        },
      ],
    },
    skills: {
      sectionTag: '# skills & proficiency',
      title: 'Technical Skills & Proficiency',
      subtitle: 'Measured proficiency levels across core software engineering technologies:',
      categories: [
        {
          key: 'backend',
          title: 'backend & programming',
          items: [
            { name: 'C# (.NET 10)', percent: 95, level: 'Advanced • 95%' },
            { name: 'SQLite', percent: 92, level: 'Advanced • 92%' },
            { name: 'REST API & JSON', percent: 90, level: 'Advanced • 90%' },
            { name: 'ASP.NET Core', percent: 82, level: 'Proficient • 82%' },
            { name: 'Python', percent: 80, level: 'Proficient • 80%' },
            { name: 'Node.js / Express', percent: 78, level: 'Proficient • 78%' },
            { name: 'PostgreSQL', percent: 76, level: 'Practical • 76%' },
          ],
        },
        {
          key: 'mobile',
          title: 'mobile systems',
          items: [
            { name: '.NET MAUI', percent: 94, level: 'Advanced • 94%' },
            { name: 'Android Native APK (Signed)', percent: 92, level: 'Advanced • 92%' },
            { name: 'MVVM Architecture', percent: 90, level: 'Advanced • 90%' },
            { name: 'Android 14+ Notifications', percent: 88, level: 'Advanced • 88%' },
            { name: 'Local Cache & Storage (SQLite)', percent: 92, level: 'Advanced • 92%' },
          ],
        },
        {
          key: 'frontend',
          title: 'frontend & web',
          items: [
            { name: 'HTML5 & CSS3', percent: 95, level: 'Advanced • 95%' },
            { name: 'Tailwind CSS', percent: 92, level: 'Advanced • 92%' },
            { name: 'JavaScript (ES6+)', percent: 90, level: 'Advanced • 90%' },
            { name: 'React.js', percent: 84, level: 'Proficient • 84%' },
            { name: 'TypeScript', percent: 80, level: 'Proficient • 80%' },
          ],
        },
        {
          key: 'devops',
          title: 'devops & engineering tools',
          items: [
            { name: 'Git & GitHub', percent: 90, level: 'Advanced • 90%' },
            { name: 'Postman', percent: 85, level: 'Proficient • 85%' },
            { name: 'Linux / Bash', percent: 75, level: 'Practical • 75%' },
            { name: 'Docker', percent: 68, level: 'Foundational • 68%' },
            { name: 'Nginx', percent: 65, level: 'Foundational • 65%' },
          ],
        },
      ],
    },
    projects: {
      sectionTag: '# projects',
      title: 'Featured Projects',
      subtitle: 'Software projects developed to apply concepts into real-world tools.',
      dailyPlannerTagline: 'Personal task planner and focus tracker built with C# .NET 10 MAUI & MVVM',
      dailyPlannerDesc: 'Offline Android planner built with Full AOT + R8, native Android AlarmManager (SetAlarmClock) alerts, 42-cell monthly calendar, Analytics charts & 35-day heatmap, Pomodoro focus timer, and SQLite (WAL) storage.',
      tabs: {
        tasks: 'Tasks',
        calendar: 'Monthly Calendar',
        pomodoro: 'Pomodoro',
        heatmap: 'Analytics',
      },
      downloadApk: 'Download DailyPlanner.apk',
      downloadSub: 'v2.1.0 Signed APK • 40.63 MB',
      downloading: 'Downloading APK...',
      architectureBtn: '📐 Architecture Layers',
      githubBtn: 'GitHub Repository',
      archTitle: 'DailyPlanner v2.1.0 Architecture',
      archLayers: [
        {
          title: '1. Presentation Layer (Views, Drawables & ViewModels)',
          tech: '.NET 10 MAUI • XAML SourceGen • Toolkit.Mvvm',
          desc: 'Singleton tab views, in-place 42-cell calendar and 35-day heatmap grids, subsetted Lucide icon font, and GraphicsView charts.',
        },
        {
          title: '2. Core Domain Layer (Models & Helpers)',
          tech: 'Pure C# .NET 10',
          desc: 'PlanTask, TaskOccurrence, Habit, AnalyticsModels, RecurrenceHelper, and NaturalInputParser.',
        },
        {
          title: '3. Infrastructure Layer (SQLite WAL & Native Android)',
          tech: 'SQLite WAL • Native AlarmManager • Full AOT + R8',
          desc: 'DatabaseContext (schema v3 fast-path), Repository layer, Doze-exempt SetAlarmClock engine, and Boot/Timezone receivers.',
        },
      ],
    },
    contact: {
      sectionTag: '# contact',
      title: 'Contact',
      subtitle: 'Got a project, partnership, or internship opportunity? Drop a line anytime.',
      copied: 'Copied!',
      copy: 'Copy',
      quickMsg: 'Let\'s build high-performance software systems together!',
      sendTelegram: 'Message on Telegram',
    },
    footer: {
      cliLine: '$ deployed with docker • vite • tls — © 2026 nurdinjonov',
      tashkent: 'Tashkent',
      top: '^ top',
    },
  },
  ru: {
    nav: {
      about: 'обо мне',
      roadmap: 'роадмап',
      skills: 'навыки',
      projects: 'проекты',
      contact: 'контакты',
    },
    hero: {
      greeting: 'привет, гость. добро пожаловать на мой сайт-портфолио.',
      role: 'c#_fullstack_engineer_',
      bio: 'Разрабатываю кроссплатформенные мобильные приложения на C# .NET 10 & MAUI и веб-решения на Clean Architecture.',
      studyLabel: 'учёба',
      studyValue: 'PDP Университет — 2 курс (Разработка ПО и программирование)',
      focusLabel: 'фокус',
      focusValue: 'C# • .NET 10 • MAUI • Fullstack • Clean Architecture',
      locationLabel: 'локация',
      locationValue: 'Ташкент, Узбекистан',
      btnProjects: 'Мои Проекты',
      btnContact: 'Связаться',
    },
    about: {
      sectionTag: '# about & roadmap',
      title: 'История Обучения и Роадмап',
      subtitle: 'От фундаментальных основ программирования до мобильной разработки на C# .NET:',
      bio: 'Инженер-программист. Студент 2 курса PDP Университета, специализируюсь на стеке C# и платформе .NET. Сочетаю академические основы с промышленной разработкой, ориентируясь на чистый код, надежную архитектуру и максимальную производительность.',
      timeline: [
        {
          step: '01',
          year: '2024 — 2025',
          title: 'Основы Frontend Разработки & Практика',
          institution: 'Frontend Course & Практические проекты',
          status: 'Фундаментальная База',
          description: 'HTML5, CSS3, JavaScript ES6+, экосистема React, создание современных адаптивных интерфейсов, асинхронные запросы и DOM архитектура.',
          skills: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React', 'Git'],
        },
        {
          step: '02',
          year: '2025 — 2026',
          title: 'PDP Университет — 1 курс Foundation',
          institution: 'PDP University (Ташкент)',
          status: 'Системное Программирование',
          description: 'Веб-разработка, алгоритмы и структуры данных, язык Python, Node.js и Express.js Fullstack разработка, REST API и реляционные базы данных.',
          skills: ['Python', 'Node.js', 'Express.js', 'PostgreSQL', 'REST API', 'Algorithms'],
        },
        {
          step: '03',
          year: '2026 — 2027',
          title: 'PDP Университет — 2 курс (C# направление)',
          institution: 'PDP University (Ташкент)',
          status: 'Текущий Этап • Углубление в C#',
          isActive: true,
          description: 'Software Development & Programming, C# .NET 10, мобильные системы .NET MAUI, ООП, Clean Architecture, локальное хранилище SQLite и Android-приложения.',
          skills: ['C#', '.NET 10', '.NET MAUI', 'Clean Architecture', 'SQLite', 'MVVM', 'Android Native'],
        },
      ],
    },
    skills: {
      sectionTag: '# skills & proficiency',
      title: 'Технические Навыки и Уровни',
      subtitle: 'Показатели владения ключевыми технологиями разработки:',
      categories: [
        {
          key: 'backend',
          title: 'backend & programming',
          items: [
            { name: 'C# (.NET 10)', percent: 95, level: 'Продвинутый • 95%' },
            { name: 'SQLite', percent: 92, level: 'Продвинутый • 92%' },
            { name: 'REST API & JSON', percent: 90, level: 'Продвинутый • 90%' },
            { name: 'ASP.NET Core', percent: 82, level: 'Хороший • 82%' },
            { name: 'Python', percent: 80, level: 'Хороший • 80%' },
            { name: 'Node.js / Express', percent: 78, level: 'Хороший • 78%' },
            { name: 'PostgreSQL', percent: 76, level: 'Практический • 76%' },
          ],
        },
        {
          key: 'mobile',
          title: 'mobile systems',
          items: [
            { name: '.NET MAUI', percent: 94, level: 'Продвинутый • 94%' },
            { name: 'Android Native APK (Signed)', percent: 92, level: 'Продвинутый • 92%' },
            { name: 'MVVM Architecture', percent: 90, level: 'Продвинутый • 90%' },
            { name: 'Android 14+ Notifications', percent: 88, level: 'Продвинутый • 88%' },
            { name: 'Local Cache & Storage (SQLite)', percent: 92, level: 'Продвинутый • 92%' },
          ],
        },
        {
          key: 'frontend',
          title: 'frontend & web',
          items: [
            { name: 'HTML5 & CSS3', percent: 95, level: 'Продвинутый • 95%' },
            { name: 'Tailwind CSS', percent: 92, level: 'Продвинутый • 92%' },
            { name: 'JavaScript (ES6+)', percent: 90, level: 'Продвинутый • 90%' },
            { name: 'React.js', percent: 84, level: 'Хороший • 84%' },
            { name: 'TypeScript', percent: 80, level: 'Хороший • 80%' },
          ],
        },
        {
          key: 'devops',
          title: 'devops & engineering tools',
          items: [
            { name: 'Git & GitHub', percent: 90, level: 'Продвинутый • 90%' },
            { name: 'Postman', percent: 85, level: 'Хороший • 85%' },
            { name: 'Linux / Bash', percent: 75, level: 'Практический • 75%' },
            { name: 'Docker', percent: 68, level: 'Базовый • 68%' },
            { name: 'Nginx', percent: 65, level: 'Базовый • 65%' },
          ],
        },
      ],
    },
    projects: {
      sectionTag: '# projects',
      title: 'Мои Проекты',
      subtitle: 'Проекты, разработанные для закрепления теоретических знаний на практике.',
      dailyPlannerTagline: 'Приложение для ежедневного планирования и аналитики на C# .NET 10 MAUI & MVVM',
      dailyPlannerDesc: 'Автономное Android-приложение с Full AOT + R8, нативным движком уведомлений Android AlarmManager (SetAlarmClock), календарем на 42 ячейки, аналитикой, Heatmap за 35 дней, таймером Pomodoro и базой SQLite (WAL).',
      tabs: {
        tasks: 'Задачи',
        calendar: 'Календарь',
        pomodoro: 'Pomodoro',
        heatmap: 'Аналитика',
      },
      downloadApk: 'Скачать DailyPlanner.apk',
      downloadSub: 'v2.1.0 Signed APK • 40.63 MB',
      downloading: 'Загрузка APK...',
      architectureBtn: '📐 Слои Архитектуры',
      githubBtn: 'Репозиторий GitHub',
      archTitle: 'Архитектура DailyPlanner v2.1.0',
      archLayers: [
        {
          title: '1. Presentation Layer (Views, Drawables & ViewModels)',
          tech: '.NET 10 MAUI • XAML SourceGen • Toolkit.Mvvm',
          desc: 'Singleton-вкладки, in-place сетки календаря (42 ячейки) и Heatmap (35 дней), шрифтовые иконки Lucide и графики GraphicsView.',
        },
        {
          title: '2. Core Domain Layer (Models & Helpers)',
          tech: 'Pure C# .NET 10',
          desc: 'PlanTask, TaskOccurrence, Habit, AnalyticsModels, RecurrenceHelper и NaturalInputParser.',
        },
        {
          title: '3. Infrastructure Layer (SQLite WAL & Native Android)',
          tech: 'SQLite WAL • Native AlarmManager • Full AOT + R8',
          desc: 'DatabaseContext (schema v3 fast-path), Repository, движок SetAlarmClock (без Doze-блокировок) и Boot/Timezone-приемники.',
        },
      ],
    },
    contact: {
      sectionTag: '# contact',
      title: 'Контакты',
      subtitle: 'Есть проект, предложение о работе или сотрудничестве? Напишите мне.',
      copied: 'Скопировано!',
      copy: 'Скопировать',
      quickMsg: 'Давайте создавать надежные программные решения вместе!',
      sendTelegram: 'Написать в Telegram',
    },
    footer: {
      cliLine: '$ deployed with docker • vite • tls — © 2026 nurdinjonov',
      tashkent: 'Ташкент',
      top: '^ наверх',
    },
  },
};
