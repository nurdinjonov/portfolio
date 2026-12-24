import { Check, Flag, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../../context/language'
import { dateKey, dayLabel, shift, weekDays } from '../utils/planner'
import type { DayProps } from '../types'

interface TaskListProps extends DayProps {
  list: React.RefObject<HTMLDivElement | null>
  onAdd: () => void
  onToggle: (id: number) => void
  onRemove: (id: number) => void
}

export function TaskList({
  tasks,
  today,
  selected,
  changeDay,
  list,
  onAdd,
  onToggle,
  onRemove,
}: TaskListProps) {
  const { t } = useApp()
  const date = dateKey(selected)
  const current = tasks.filter((task) => task.date === date)
  const completed = current.filter((task) => task.done).length
  const percent = current.length ? Math.round((100 * completed) / current.length) : 0
  const week = weekDays(selected)
  return (
    <>
      <div className="day-title">
        <b>
          {date === dateKey(today) ? t.today : date === dateKey(shift(today, 1)) ? t.tomorrow : t.demoTabs[0]}
        </b>
        <span>{dayLabel(selected, t.locale)}</span>
      </div>
      <div className="week">
        {week.map((day, i) => (
          <button
            key={i}
            aria-description={dayLabel(day, t.locale)}
            aria-pressed={dateKey(day) === date}
            onClick={() => changeDay(day)}
          >
            {t.days[i]}
            <b>{day.getDate()}</b>
          </button>
        ))}
      </div>
      <div className="daily-progress">
        <div>
          <strong>{t.progress}</strong>
          <small>
            {completed}/{current.length} {t.done}
          </small>
        </div>
        <div className="ring" style={{ background: 'conic-gradient(#5ce7bc ' + percent + '%,#ffffff22 0)' }}>
          <b>{percent}%</b>
        </div>
      </div>
      <div
        className="task-list"
        role="group"
        aria-label={t.demoTabs[0]}
        ref={list}
        key={date}
        aria-live="polite"
      >
        {current.map((task) => {
          const title = task.sample === undefined ? task.title : t.tasks[task.sample]
          return (
            <div
              className={'task level' + task.priority + (task.sample === undefined ? ' inserted' : '')}
              key={task.id}
            >
              <button aria-pressed={task.done} onClick={() => onToggle(task.id)}>
                <i>{task.done && <Check size={12} strokeWidth={3} />}</i>
                <span>
                  <b title={title}>{title}</b>
                  <small>
                    {task.time}
                    {task.tag && '  ·  #' + task.tag}
                  </small>
                </span>
              </button>
              {task.sample !== undefined ? (
                <Flag size={13} aria-label={t.priority[task.priority]} />
              ) : (
                <button
                  className="remove"
                  aria-label={t.remove + ' ' + task.title}
                  onClick={() => onRemove(task.id)}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          )
        })}
        {!current.length && (
          <div className="empty-day">
            {t.empty}
            <button onClick={onAdd}>
              <Plus size={14} />
              {t.add}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
