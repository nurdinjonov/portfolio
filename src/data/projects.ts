import type { Project } from '../types';

export const projects: Project[] = [
  {
    id: 'daily-planner',
    title: 'DailyPlanner & Focus',
    tagline: 'C# .NET 10 MAUI texnologiyasida yaratilgan kundalik rejalashtirish va fokus ilovasi',
    category: 'Mobil Ilova',
    version: 'v2.1.0 Signed Release',
    status: 'Production',
    description: 
      'MVVM va Repository arxitekturasida qurilgan, SQLite (WAL) bilan oflayn ishlovchi mobil ilova: Full AOT + R8 + XAML SourceGen optimizatsiyasi, nativ Android AlarmManager (SetAlarmClock) eslatma dvigateli, 42 katakli tezkor oylik taqvim, Tahlil grafiklari, 35 kunlik heatmap va Pomodoro fokus taymeri.',
    keyFeatures: [
      'Full AOT + R8 + XAML SourceGen va subset Lucide shrift ikonkalari bilan tezkor oflayn ishlash',
      'Nativ Android AlarmManager (SetAlarmClock + BroadcastReceiver + BootReceiver) orqali ishonchli eslatmalar',
      'Rejalarni to\'liq tahrirlash va takroriy jadval istisnolari (rolling reminder zanjiri bilan)',
      '61 kunlik gorizontal sana slayderi va qayta ishlatiluvchi 42 katakli oylik taqvim',
      'Tahlil bo\'limi: GraphicsView xalqasimon progress, 7 kunlik ustunli grafik va yo\'nalishlar reytingi',
      '35 kunlik Du–Ya faollik heatmap matritsasi va kunlik tafsilotlar',
      'Odatlar zanjiri (Streaks), 7 kunlik haftalik jadval va rekordlar tarixi',
      'Pomodoro fokus taymeri (fon alarmi, UTC qayta tiklash va 25/5/15 rejimlar)',
      'Natural Input Parser ("Ertaga soat 16.30 da C# darsi #c# !yuqori") va JSON/Markdown eksport',
      'Profil bo\'limida 10 soniyalik fon eslatma testi va tizim holati diagnostikasi'
    ],
    techStack: [
      'C# 14',
      '.NET 10 MAUI',
      'CommunityToolkit.Mvvm',
      'SQLite (WAL + user_version)',
      'Microsoft.Maui.Graphics',
      'Native Android AlarmManager',
      'Full AOT + R8 + SourceGen'
    ],
    apkFileName: 'DailyPlanner.apk',
    apkSize: '40.63 MB',
    githubUrl: 'https://github.com/nurdinjonov/dailyPlanner',
    featured: true,
    metrics: [
      { label: 'Hajmi (Full AOT)', value: '40.63 MB' },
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
