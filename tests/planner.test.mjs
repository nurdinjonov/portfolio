import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  parseTask,
  shift,
  dateKey,
  weekStart,
  initialTasks,
  weekDays,
  weekLabel,
  localDate,
  weekStats,
  clockText,
  dayLabel,
  monthLabel,
} from '../src/features/dailyplanner/utils/planner.ts'
import { translations } from '../src/locales/index.ts'
const lastDay = new Date(2026, 11, 31, 23, 59)

test('All three sample prompts schedule the correct high priority task', () => {
  for (const t of Object.values(translations)) {
    const task = parseTask(t.example, lastDay)
    assert.equal(task.time, '16:30')
    assert.equal(task.date, '2027-01-01')
    assert.equal(task.tag, 'PDP')
    assert.equal(task.priority, 2)
    assert.ok(task.title.includes('C#'))
  }
})
test('The day after tomorrow, dot notation, and an attached time suffix', () => {
  assert.deepEqual(parseTask('Indinga soat 9.05da SQL so‘rovi #Dars !past', lastDay), {
    date: '2027-01-02',
    time: '09:05',
    title: 'SQL so‘rovi',
    tag: 'Dars',
    priority: 0,
    done: false,
  })
})
test('A task without an explicit date belongs to the selected day', () => {
  assert.equal(parseTask('Soat 8 da yugurish', lastDay, shift(lastDay, -3)).date, '2026-12-28')
  assert.equal(parseTask('Soat 8 da yugurish', lastDay).time, '08:00')
  assert.equal(parseTask('Bugun 00:00 kitob', lastDay, shift(lastDay, 2)).date, '2026-12-31')
})
test('Invalid time and missing titles are rejected', () => {
  for (const s of [' ', '25:30 dars', '9:99 dars', '15:00 #Ish !past', 'Ertaga 16:00'])
    assert.equal(parseTask(s, lastDay), null)
})
test('Dates, weekly calendar and countdown work across boundaries', () => {
  assert.equal(dateKey(weekStart(new Date(2027, 0, 3))), '2026-12-28')
  assert.equal(dayLabel(lastDay, 'uz-UZ'), '31-dekabr')
  assert.equal(monthLabel(lastDay, 'uz-UZ'), 'Dekabr 2026')
  assert.equal(clockText(299), '04:59')
  assert.equal(clockText(0), '00:00')
})

test('Monday to Sunday totals include both endpoints and exclude adjacent weeks', () => {
  const dates = weekDays(lastDay).map(dateKey)
  assert.deepEqual(dates, [
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
  ])
  const tasks = initialTasks(lastDay)
  for (const delta of [-4, -3, 3, 4]) {
    tasks.push({ ...tasks[0], id: 100 + delta, done: true, date: dateKey(shift(lastDay, delta)) })
  }
  const stats = weekStats(lastDay, tasks)
  assert.deepEqual(
    stats.days.map(({ done, total }) => [done, total]),
    [
      [1, 1],
      [0, 0],
      [0, 0],
      [2, 4],
      [0, 0],
      [0, 0],
      [1, 1],
    ],
  )
  assert.equal(stats.done, 4)
  assert.equal(stats.total, 6)
  assert.equal(weekStats(lastDay, []).total, 0)
})

test('Each demo gets independent tasks and valid labels in every language', () => {
  const tasks = initialTasks(lastDay)
  tasks[0].done = true
  assert.equal(initialTasks(lastDay)[0].done, false)
  for (const t of Object.values(translations)) {
    for (const { sample, priority } of tasks) {
      assert.ok(t.tasks[sample].trim())
      assert.ok(t.priority[priority].trim())
    }
  }
})

test('English AM/PM, including midnight, noon and punctuation', () => {
  for (const [input, value] of [
    ['5 pm', '17:00'],
    ['5:40 PM', '17:40'],
    ['5.04p.m.', '17:04'],
    ['12 am', '00:00'],
    ['12:15 a.m.', '00:15'],
    ['12pm', '12:00'],
    ['7AM', '07:00'],
  ]) {
    const task = parseTask('Buy milk tomorrow at ' + input, lastDay)
    assert.equal(task?.time, value, input)
    assert.equal(task.title, 'Buy milk')
    assert.equal(task.date, '2027-01-01')
  }
})

test('Uzbek and Russian period, suffix and punctuation handling', () => {
  for (const [input, value, title] of [
    ['Uchrashuv 17:30, ertaga', '17:30', 'Uchrashuv'],
    ['Ertaga, soat 9 da: .NET darsi', '09:00', '.NET darsi'],
    ['Ertaga kechki soat 5:05da dars', '17:05', 'dars'],
    ['Ertaga 8-da yugurish', '08:00', 'yugurish'],
    ['Ertaga 17:30, uchrashuv #PDP, !yuqori.', '17:30', 'uchrashuv'],
    ['Завтра, встреча в 8 утра', '08:00', 'встреча'],
    ['Завтра в 5 часов вечера, урок C#', '17:00', 'урок C#'],
    ['Завтра в 18.25, тренировка', '18:25', 'тренировка'],
  ]) {
    const task = parseTask(input, lastDay)
    assert.equal(task?.time, value, input)
    assert.equal(task.title, title)
    assert.equal(task.date, '2027-01-01')
  }
})

test('Reject malformed or conflicting times rather than defaulting to noon', () => {
  for (const input of [
    'Ertaga soat 9.5 dars',
    'at 9:5 call',
    '9:00:15 call',
    '9: call',
    'work 27:00,',
    'meeting 0 am',
    'at 13 pm work',
    'в 25 встреча',
    '12:80 pm test',
    'soat 123 da dars',
    '10:00 11:00 work',
    'tomorrow today work',
    '9:30, ertaga!',
    '12 pm, #PDP',
    'soat 9: dars',
    'soat 9,5 dars',
  ])
    assert.equal(parseTask(input, lastDay), null, input)
  assert.equal(parseTask('Read 3 books', lastDay).time, '12:00')
})

test('A selected week is distinct from this week, even across New Year', () => {
  assert.equal(weekLabel(shift(lastDay, 3), lastDay, 'uz-UZ', 'Bu hafta'), 'Bu hafta')
  assert.equal(weekLabel(lastDay, shift(lastDay, 4), 'uz-UZ', 'Bu hafta'), '28-dekabr 2026 – 3-yanvar 2027')
  for (const t of Object.values(translations)) {
    assert.match(weekLabel(shift(lastDay, 7), lastDay, t.locale, t.week), /2027/)
  }
})

test('Local dates survive DST changes and midnight without UTC shifts', () => {
  for (const key of ['2026-03-08', '2026-11-01', '2026-12-31']) {
    const local = localDate(key)
    assert.equal(dateKey(local), key)
    assert.equal(local.getHours(), 12)
    assert.equal(dateKey(shift(shift(local, 1), -1)), key)
    assert.equal(parseTask('Tomorrow at 12 am run', local).date, dateKey(shift(local, 1)))
  }
})
