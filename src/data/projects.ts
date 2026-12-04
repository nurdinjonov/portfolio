import type { Project } from '../types';

export const projects: Project[] = [
  {
    id: 'daily-planner',
    title: 'DailyPlanner & Focus',
    tagline: 'C# .NET 10 MAUI texnologiyasida yaratilgan kundalik rejalashtirish va fokus ilovasi',
    category: 'Mobil Ilova',
    version: 'v2.0.0 Signed Release',
    status: 'Production',
    description: 
      'MVVM va Repository arxitekturasida qurilgan, SQLite (WAL) bilan oflayn ishlovchi mobil ilova: qayta ishlangan Tahlil grafiklari, 35 kunlik heatmap matritsasi, 42 katakli oylik taqvim, takroriy vazifalar, BootReceiver orqali tiklanadigan eslatmalar, Pomodoro fokus taymeri va tabiiy matn tahlilchisi (NLP).',
    keyFeatures: [
      'Zamonaviy Border UI, qorong\'i/yorug\' rejim va Plus Jakarta Sans + JetBrains Mono shriftlari',
      'Rejalarni to\'liq tahrirlash va takroriy jadval istisnolari (RFC 5545 uslubida)',
      '61 kunlik gorizontal sana slayderi va 42 katakli Dushanbadan boshlanuvchi oylik taqvim',
      'Tahlil bo\'limi: GraphicsView xalqasimon progress, 7 kunlik ustunli grafik va yo\'nalishlar reytingi',
      '35 kunlik Du–Ya faollik heatmap matritsasi va kunlik tafsilotlar',
      'Android 8–16 uchun aniq/ekonom eslatmalar (Exact Alarm fallback & BootReceiver)',
      'Odatlar zanjiri (Streaks), 7 kunlik haftalik jadval va rekordlar tarixi',
      'Pomodoro fokus taymeri (UTC taymer mexanizmi va 25/5/15 rejimlar)',
      'Natural Input Parser v2 ("Ertaga 16:30 da C# darsi #c# !yuqori") va JSON/Markdown eksport',
      'Kengaytirilgan vektor SVG ilova logotipi va tez almashtiriladigan 6 ta bo\'lim'
    ],
    techStack: [
      'C# 13',
      '.NET 10 MAUI',
      'CommunityToolkit.Mvvm',
      'SQLite (e_sqlite3 3.53)',
      'Microsoft.Maui.Graphics',
      'Android Alarms & BootReceiver',
      'ILLink AOT'
    ],
    apkFileName: 'DailyPlanner.apk',
    apkSize: '32.74 MB',
    githubUrl: 'https://github.com/nurdinjonov/dailyPlanner',
    featured: true,
    metrics: [
      { label: 'Hajmi (AOT)', value: '32.74 MB' },
      { label: 'Ma\'lumotlar Bazasi', value: 'SQLite WAL' },
      { label: 'SDK Framework', value: '.NET 10.0' },
      { label: 'Android Versiya', value: 'Android 8.0 - 16' }
    ],
    screens: [
      {
        id: 'tasks',
        title: 'Mening Rejalarim',
        badge: 'Natural Input & Recurrence',
        description: 'Vazifalar, ustuvorliklar va takrorlanuvchi dars jadvallarini boshqarish.',
        highlights: ['Takrorlanuvchi haftalik darslar', 'Filtrlash va tezkor qidiruv', 'Aniq eslatma vaqtlari']
      },
      {
        id: 'calendar',
        title: 'Oylik Interaktiv Taqvim',
        badge: 'Google Calendar Grid',
        description: '42 katakli to\'liq oylik to\'r va kunlar ustidagi dinamik vazifa indikatorlari.',
        highlights: ['Kun bo\'yicha saralash', 'Rangli task indikator nuqtalari', 'Bajarildi deb belgilash']
      },
      {
        id: 'pomodoro',
        title: 'Fokus Taymeri',
        badge: '25m Pomodoro Engine',
        description: 'Diqqatni bir joyga jamlash, tanaffuslar davriyligi va kunlik fokus daqiqalari.',
        highlights: ['Katta neon taymer', 'Kunlik fokus rekordi', 'Fon rejimida ovozli signal']
      },
      {
        id: 'stats',
        title: 'Tahlil & 35-Kunlik Heatmap',
        badge: 'Analytics & Activity Matrix',
        description: '7 kunlik grafik, yo\'nalishlar tahlili va 35 kunlik intizom xaritasi.',
        highlights: ['Haftalik ustunli grafik', 'Yo\'nalishlar reytingi', 'Unumdorlik foizi tahlili']
      }
    ]
  }
];
