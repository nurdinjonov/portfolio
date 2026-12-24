import { uz, type Translations } from './uz.ts'
import { en } from './en.ts'
import { ru } from './ru.ts'

export type { Translations }
export const languages = { uz: 'O‘zbekcha', en: 'English', ru: 'Русский' }
export type Language = keyof typeof languages
export const translations: Record<Language, Translations> = { uz, en, ru }
