import { useApp } from '../../../context/language'
import { dayLabel, weekLabel, weekStats } from '../utils/planner'
import type { DayProps } from '../types'

export function Statistics({ tasks, today, selected, changeDay }: DayProps) {
  const { t } = useApp()
  const { days, done, total } = weekStats(selected, tasks)
  return (
    <div className="stats-view">
      <h2>{weekLabel(selected, today, t.locale, t.week)}</h2>
      <div className="chart">
        {days.map(({ day, done: completed, total: count }, i) => (
          <button
            key={i}
            aria-description={dayLabel(day, t.locale) + ', ' + completed + '/' + count}
            onClick={() => changeDay(day)}
          >
            <b>{completed}</b>
            <i style={{ height: Math.max(3, (completed / Math.max(1, count)) * 100) + '%' }} />
            {t.days[i]}
          </button>
        ))}
      </div>
      <p>
        {t.total}
        <b>
          {done}/{total}
        </b>
      </p>
      <button onClick={() => changeDay(today)}>{t.today}</button>
    </div>
  )
}
