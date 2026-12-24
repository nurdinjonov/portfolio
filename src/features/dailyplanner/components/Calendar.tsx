import { useRef, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '../../../context/language'
import { dateKey, dayLabel, shift, monthLabel, weekStart } from '../utils/planner'
import type { DayProps } from '../types'

interface CalendarProps extends DayProps {
  month: Date
  setMonth: (month: Date) => void
}

export function Calendar({ tasks, today, selected, month, setMonth, changeDay }: CalendarProps) {
  const { t } = useApp()
  const date = dateKey(selected)
  const datesWithTasks = new Set(tasks.map((task) => task.date))
  const calendarStart = weekStart(new Date(month.getFullYear(), month.getMonth(), 1))
  const days = Array.from({ length: 6 * 7 }, (_, i) => shift(calendarStart, i))
  const grid = useRef<HTMLDivElement>(null)
  const cursor =
    selected.getFullYear() === month.getFullYear() && selected.getMonth() === month.getMonth()
      ? date
      : dateKey(new Date(month.getFullYear(), month.getMonth(), 1))
  function navigate(event: KeyboardEvent<HTMLButtonElement>, day: Date) {
    const offset: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    const delta = offset[event.key]
    if (delta === undefined || event.altKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    const next = shift(day, delta)
    if (month.getMonth() !== next.getMonth()) setMonth(next)
    requestAnimationFrame(() => {
      const target = grid.current?.querySelector<HTMLButtonElement>('[data-day="' + dateKey(next) + '"]')
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest' })
    })
  }
  return (
    <div className="calendar">
      <div>
        <button
          aria-label={t.prevMonth}
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <ChevronLeft />
        </button>
        {monthLabel(month, t.locale)}
        <button
          aria-label={t.nextMonth}
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        >
          <ChevronRight />
        </button>
      </div>
      <div ref={grid}>
        {t.days.map((d) => (
          <span key={d}>{d}</span>
        ))}
        {days.map((day) => {
          const key = dateKey(day)
          return (
            <button
              aria-label={dayLabel(day, t.locale)}
              aria-pressed={key === date}
              data-day={key}
              tabIndex={key === cursor ? 0 : -1}
              onKeyDown={(event) => navigate(event, day)}
              key={key}
              className={
                (month.getMonth() === day.getMonth() ? '' : 'outside ') +
                (datesWithTasks.has(key) ? 'has-task' : '')
              }
              onClick={() => changeDay(day)}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
      <button onClick={() => changeDay(today)}>{t.today}</button>
    </div>
  )
}
