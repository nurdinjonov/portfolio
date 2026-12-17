export interface Task {
  id: number
  title: string
  tag: string
  time: string
  date: string
  priority: number
  done: boolean
  sample?: number
}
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
// Some embedded browsers omit Uzbek month names in their Intl data.
const uzMonths = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
]
export function monthLabel(d: Date, locale: string) {
  if (locale === 'uz-UZ') {
    const month = uzMonths[d.getMonth()]
    return month[0].toUpperCase() + month.slice(1) + ' ' + d.getFullYear()
  }
  return d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}
export function dayLabel(d: Date, locale: string) {
  if (locale === 'uz-UZ') return d.getDate() + '-' + uzMonths[d.getMonth()]
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'long' })
}
export function clockText(seconds: number) {
  return pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
}

// A small, deterministic subset of the app's natural input parser, run only in the browser.
export function parseTask(raw: string, today: Date, selected: Date = today) {
  let date = selected
  let text = raw
    .trim()
    .replace(
      /(?:^|\s)(ertaga(?:gi|ga)?|tomorrow|завтра|indin(?:ga)?|послезавтра|bugun|today|сегодня)(?=\s|$)/iu,
      (_, word: string) => {
        const days = /^(indin|послезавтра)/iu.test(word)
          ? 2
          : /^(ertaga|tomorrow|завтра)/iu.test(word)
            ? 1
            : 0
        date = shift(today, days)
        return ' '
      },
    )
  const tag = text.match(/(?:^|\s)#([\p{L}\p{N}_‘’'#+-]+)/u)
  if (tag) text = text.replace(tag[0], ' ')
  const priority = text.match(
    /(?:^|\s)!(yuqori|high|важно|высокий|o[ʻ'‘’]?rta|medium|средний|past|low|низкий)(?=\s|$)/iu,
  )
  if (priority) text = text.replace(priority[0], ' ')
  const time =
    text.match(/(?:^|\s)(?:(?:soat|at|в)\s+)?(\d{1,2})[:.](\d{2})(?:\s*(?:da|ga|dan))?(?=$|\s)/iu) ??
    text.match(/(?:^|\s)soat\s+(\d{1,2})(?:\s*(?:da|ga|dan))?(?=$|\s)/iu)
  if (time) text = text.replace(time[0], ' ')
  const hour = Number(time?.[1] ?? 12),
    minute = Number(time?.[2] ?? 0)
  const title = text.replace(/\s+/g, ' ').trim()
  if (!title || hour > 23 || minute > 59 || (!time && /(?:^|\s)\d+:\d+/.test(text))) return null
  const level = priority?.[1] ?? ''
  return {
    title,
    tag: tag?.[1] ?? '',
    date: dateKey(date),
    time: pad(hour) + ':' + pad(minute),
    done: false,
    priority: /yuqori|high|важно|высокий/iu.test(level) ? 2 : /past|low|низкий/iu.test(level) ? 0 : 1,
  }
}
export function initialTasks(today: Date): Task[] {
  return ['09:00', '11:30', '16:00', '18:30'].map((time, i) => ({
    id: i,
    sample: i,
    title: '',
    time,
    date: dateKey(today),
    tag: ['PDP', 'Backend', 'Study', 'PDP'][i],
    done: i > 1,
    priority: [2, 1, 0, 1][i],
  }))
}
