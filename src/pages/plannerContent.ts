import type { Language } from '../locales/index'

// Historical results belong to this release, even when a newer APK is published.
export const testedVersion = '3.0.3'
export const versions = [testedVersion, '3.0.2', '3.0.1'] as const
export const components = [
  '.NET MAUI · MVVM',
  'NaturalInputParser',
  'SQLite · WAL',
  'Android · AlarmManager',
] as const

type Copy = {
  demoTitle: string
  problem: string
  input: string
  reset: string
  hint: string
  full: string
  fields: readonly [string, string, string, string]
  features: readonly [string, string, string]
  system: readonly [string, string, string, string]
  results: string
  metrics: readonly [string, string, string]
  observation: string
  history: string
  changes: readonly [string, string, string]
  install: string
  offline: string
}
export const content: Record<Language, Copy> = {
  uz: {
    demoTitle: 'Bir jumladan tayyor reja',
    problem:
      'Har safar taqvimni ochib, sana va vaqtni alohida tanlash shart emas. Rejangizni odatdagidek yozing.',
    input: 'Reja matni',
    reset: 'Misolni tiklash',
    hint: 'Bu brauzer namunasi. Vaqt yozilmasa, 12:00 olinadi. Telefonga eslatma o‘rnatilmaydi.',
    full: 'To‘liq demoni ochish',
    fields: ['Vazifa', 'Sana va vaqt', 'Teg', 'Ustuvorlik'],
    features: [
      'Rejalarni taqvimda ko‘ring yoki Android vidjetidan bajaring. Diqqatni jamlash uchun Pomodoro taymerini yoqing.',
      'Oxirgi 30 kundagi faolligingizni solishtiring va qaysi odatlarni muntazam bajarayotganingizni ko‘ring.',
      'Bildirishnomalar, tungi rejim va ma’lumotlarni zaxiralashni bir joydan boshqaring.',
    ],
    system: [
      'XAML ekranlari ViewModel orqali kunlik rejalar va taqvimga bog‘langan. Vazifa o‘zgarsa, ikkala ko‘rinish ham yangilanadi.',
      'C# moduli o‘zbekcha matndan vaqt, toifa va ustuvorlikni ajratadi. Takroriy rejalar uchun navbatdagi sana hisoblanadi.',
      'Rejalar telefonning o‘zida saqlanadi. SQLite o‘zgarishlarni avval WAL jurnaliga yozadi. Rejalarni ko‘rish va tahrirlash uchun internet kerak emas.',
      'Har bir reja uchun eng yaqin signal o‘rnatiladi. Aniq vaqtga ruxsat bo‘lmasa, signal taxminiy vaqtda ishlaydi. Telefon qayta yoqilganda eslatmalar bazadan tiklanadi.',
    ],
    results: 'Sinov natijalari',
    metrics: ['avtomatik test o‘tdi', 'o‘tish yo‘nalishi tekshirildi', 'kadr tahlil qilindi'],
    observation:
      'Oltita bo‘lim orasida 42 marta o‘tishda pastki menyu siljimadi va qora chaqnash kuzatilmadi. Sinov tik ekranda, tungi rejimda o‘tkazildi.',
    history: 'Versiyalar tarixi',
    changes: [
      'Bo‘lim almashganda, jumladan tahlil ilk ochilganda, pastki menyu siljishi tuzatildi.',
      'Bo‘limlar o‘rtasida yonlama o‘tish qo‘shildi. Animatsiya tizim sozlamalariga moslashtirildi.',
      'Vaqti kelmagan rejani bajarildi deb belgilash cheklab qo‘yildi. Vidjet va bildirishnomalar ham shu qoidaga amal qiladi.',
    ],
    install: 'Android uchun yuklab oling',
    offline: 'Oflayn ishlaydi',
  },
  en: {
    demoTitle: 'From sentence to schedule',
    problem: 'Skip the date and time pickers. Type a task the way you would write it in a message.',
    input: 'Task text',
    reset: 'Restore example',
    hint: 'This browser demo uses noon when no time is given. It does not set a reminder on your phone.',
    full: 'Open the full demo',
    fields: ['Task', 'Date and time', 'Tag', 'Priority'],
    features: [
      'Review your calendar or check off tasks from the Android widget. Start a Pomodoro timer for focused work.',
      'Compare the last 30 days of activity and see which habits you keep up consistently.',
      'Manage notifications, dark mode and local backups in one place.',
    ],
    system: [
      'XAML screens bind to view models. Changing a task updates the daily list and calendar together.',
      'A C# parser extracts time, category and priority from Uzbek text. For recurring tasks, the app calculates the next occurrence.',
      'Tasks stay on the phone. SQLite writes changes to a write-ahead log (WAL). Reading and editing tasks works offline.',
      'The app schedules only the next alarm per task. If exact alarms are unavailable, it uses an approximate time. After a reboot, it restores reminders from local storage.',
    ],
    results: 'Testing on Android',
    metrics: ['automated tests passed', 'navigation paths checked', 'video frames reviewed'],
    observation:
      'Across 42 transitions between six sections, the bottom bar stayed in place and no black flashes appeared. The device was in portrait orientation with dark mode enabled.',
    history: 'Version history',
    changes: [
      'Fixed a shift in the bottom bar when switching sections, including the first visit to analytics.',
      'Added horizontal transitions that respect system animation settings.',
      'Prevented early completion of scheduled tasks in the app, widgets and notifications.',
    ],
    install: 'Download for Android',
    offline: 'Works offline',
  },
  ru: {
    demoTitle: 'От фразы к задаче',
    problem:
      'Не нужно каждый раз открывать календарь и выбирать время. Запишите задачу так, как написали бы её в сообщении.',
    input: 'Текст задачи',
    reset: 'Вернуть пример',
    hint: 'Если время не указано, демо подставит 12:00. Напоминание на телефоне не создаётся.',
    full: 'Открыть полную демоверсию',
    fields: ['Задача', 'Дата и время', 'Метка', 'Приоритет'],
    features: [
      'Проверяйте планы в календаре или отмечайте задачи в виджете Android. Для работы без отвлечений включите таймер Pomodoro.',
      'Сравнивайте активность за 30 дней и отслеживайте регулярность привычек.',
      'Настраивайте уведомления, тёмную тему и резервное копирование в одном разделе.',
    ],
    system: [
      'Экраны на XAML связаны с моделями представления. При изменении задачи обновляются и список на день, и календарь.',
      'Модуль на C# извлекает время, категорию и приоритет из текста на узбекском языке. Для повторяющихся задач приложение вычисляет следующую дату.',
      'Задачи хранятся на телефоне. SQLite сначала записывает изменения в журнал WAL. Просмотр и редактирование работают без интернета.',
      'Для каждой задачи планируется ближайший сигнал. Если точные сигналы недоступны, используется примерное время. После перезагрузки напоминания восстанавливаются из базы.',
    ],
    results: 'Тестирование на Android',
    metrics: ['автотестов пройдено', 'маршрутов между разделами проверено', 'кадра записи изучено'],
    observation:
      'За 42 перехода между шестью разделами нижнее меню не смещалось, чёрных вспышек не было. Проверка проходила в портретной ориентации с тёмной темой.',
    history: 'История версий',
    changes: [
      'Исправлено смещение нижнего меню при смене разделов, в том числе при первом открытии аналитики.',
      'Добавлены горизонтальные переходы с учётом системных настроек анимации.',
      'Задачи нельзя завершить до начала запланированного времени. Правило действует и в виджетах, и в уведомлениях.',
    ],
    install: 'Скачать для Android',
    offline: 'Работает без интернета',
  },
}
