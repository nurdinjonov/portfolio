import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  parseTask,
  shift,
  dateKey,
  weekStart,
  clockText,
  dayLabel,
  monthLabel,
} from '../src/utils/planner.ts'
import { translations } from '../src/data/translations.ts'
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
