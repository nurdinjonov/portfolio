import { uzMonths } from '../../../locales/uzMonths.ts'
import type { Task } from '../types'

const pad = (n: number) => String(n).padStart(2, '0')
export function dateKey(d: Date) {
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
}
export function shift(d: Date, delta: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta, 12)
}
export function weekStart(d: Date) {
  return shift(d, -((d.getDay() + 6) % 7))
}

export function monthLabel(d: Date, locale: string) {
  if (locale === 'uz-UZ') {
    const month = uzMonths[d.getMonth()]
    if (!month) return d.toString()
    return month.charAt(0).toUpperCase() + month.slice(1) + ' ' + d.getFullYear()
  }
  return d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}
export function dayLabel(d: Date, locale: string) {
  if (locale === 'uz-UZ') return d.getDate() + '-' + uzMonths[d.getMonth()]
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'long' })
}
export function weekLabel(selected: Date, today: Date, locale: string, current: string) {
  const first = weekStart(selected)
  if (dateKey(first) === dateKey(weekStart(today))) return current
  const last = shift(first, 6)
  const startYear = first.getFullYear() === last.getFullYear() ? '' : ' ' + first.getFullYear()
  return dayLabel(first, locale) + startYear + ' – ' + dayLabel(last, locale) + ' ' + last.getFullYear()
}

export function localDate(key: string) {
  return new Date(key + 'T12:00:00')
}

export function clockText(seconds: number) {
  return pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
}

// Only strip punctuation around scheduling tokens. Keep e.g. C#, .NET and title text intact.
const relativeDay =
  /(?<![\p{L}\p{N}_#])(ertaga(?:gi|ga)?|tomorrow|завтра|indin(?:ga)?|послезавтра|bugun|today|сегодня)(?![\p{L}\p{N}_])/giu
const tagPattern = /(?<![\p{L}\p{N}_#])#([\p{L}\p{N}_‘’'#+-]+)/u
const priorityPattern =
  /!(yuqori|high|важно|высокий|o[ʻ'‘’]?rta|medium|средний|past|low|низкий)(?![\p{L}\p{N}_])/iu

// An unmarked integer is part of the title. An hour needs a prefix, minutes or a suffix.
const timePattern =
  /(?<![\p{L}\p{N}_:.+-])(?:(ertalab(?:ki)?|kech(?:ki|qurun)|tushdan\s+keyin)\s+)?(?:(soat|at|в)\s+)?(\d+)(?:([:.])(\d+))?(?:\s*-?(da|ga|dan|час(?:а|ов)?|ч\.?))?(?:\s*(a\.?m\.?|p\.?m\.?|утра|вечера|дня|ночи))?(?![\p{L}\p{N}_]|[.:]\d)/giu

function parseTime(text: string) {
  if (/(?:^|[\s,;])(?:soat\s+|at\s+|в\s+)?\d+:(?!\d{2}(?![\d:]))/iu.test(text)) return null
  if (/(?:^|\s)(?:soat|at|в)\s+\d+[,;]\d/iu.test(text)) return null
  let time: string | undefined
  for (const match of text.matchAll(timePattern)) {
    const [token, period, prefix, digits, separator, minutes, suffix, meridiem] = match
    if (!digits || !(period || prefix || separator || suffix || meridiem)) continue
    if (time || digits.length > 2 || (separator && minutes?.length !== 2)) return null
    let hour = Number(digits)
    const minute = Number(minutes ?? 0)
    if (hour > 23 || minute > 59 || (period && meridiem)) return null
    const marker = period ?? meridiem
    if (marker) {
      if (hour < 1 || hour > 12) return null
      const pm = /^(p|kech|tushdan|вечера|дня)/iu.test(marker)
      hour = (hour % 12) + (pm ? 12 : 0)
    }
    time = pad(hour) + ':' + pad(minute)
    text = text.slice(0, match.index) + ' ' + text.slice(match.index + token.length)
  }
  // A malformed explicit time must never silently become the noon default.
  if (/(?:^|[\s,;])(?:\d+:|:\d|\d{1,2}\.\d{1,2}(?=\s|$)|(?:soat|at|в)\s*[-+]?\d|[+-]\d+[:.]\d+)/iu.test(text))
    return null
  return { time: time ?? '12:00', title: text }
}

export function parseTask(raw: string, today: Date, selected: Date = today): Omit<Task, 'id'> | null {
  let date = selected
  let dateCount = 0
  let text = raw.trim().replace(relativeDay, (_, word: string) => {
    dateCount++
    const days = /^(indin|послезавтра)/iu.test(word) ? 2 : /^(ertaga|tomorrow|завтра)/iu.test(word) ? 1 : 0
    date = shift(today, days)
    return ' '
  })
  if (dateCount > 1) return null
  const tag = text.match(tagPattern)
  if (tag) text = text.replace(tag[0], ' ')
  const priority = text.match(priorityPattern)
  if (priority) text = text.replace(priority[0], ' ')
  const parsed = parseTime(text)
  if (!parsed) return null
  const title = parsed.title
    .replace(/\s+/g, ' ')
    .replace(/^[\s,;:!?]+|[\s,;:]+$/gu, '')
    .replace(/^\.(?!\p{L})\s*|\s+[.!?]$/gu, '')
    .replace(/\s+([,;!?])/g, '$1')
    .replace(/[,;:]+$/u, '')
    .trim()
  if (!/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(title)) return null
  const level = priority?.[1] ?? ''
  return {
    title,
    tag: tag?.[1] ?? '',
    date: dateKey(date),
    time: parsed.time,
    done: false,
    priority: /yuqori|high|важно|высокий/iu.test(level) ? 2 : /past|low|низкий/iu.test(level) ? 0 : 1,
  }
}

const samples = [
  { sample: 0, time: '09:00', tag: 'PDP', done: false, priority: 2 },
  { sample: 1, time: '11:30', tag: 'Backend', done: false, priority: 1 },
  { sample: 2, time: '16:00', tag: 'Study', done: true, priority: 0 },
  { sample: 3, time: '18:30', tag: 'PDP', done: true, priority: 1 },
] as const

export function initialTasks(today: Date): Task[] {
  const date = dateKey(today)
  return samples.map((item) => ({ ...item, id: item.sample, title: '', date }))
}

export function weekDays(selected: Date) {
  const first = weekStart(selected)
  return Array.from({ length: 7 }, (_, i) => shift(first, i))
}

export function weekStats(selected: Date, tasks: readonly Task[]) {
  const days = weekDays(selected).map((day) => ({ day, done: 0, total: 0 }))
  const byDate = new Map(days.map((item) => [dateKey(item.day), item]))
  let done = 0
  let total = 0
  for (const task of tasks) {
    const item = byDate.get(task.date)
    if (!item) continue
    item.total++
    total++
    if (task.done) {
      item.done++
      done++
    }
  }
  return { days, done, total }
}
