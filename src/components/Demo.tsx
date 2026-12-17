import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import {
  ArrowUp,
  BatteryFull,
  ChartNoAxesColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Flag,
  ListChecks,
  Maximize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Signal,
  Sparkles,
  Timer,
  Trash2,
  Wifi,
} from 'lucide-react'
import { useApp } from '../context/language'
import {
  clockText,
  dateKey,
  dayLabel,
  initialTasks,
  monthLabel,
  parseTask,
  shift,
  weekStart,
  type Task,
} from '../utils/planner'
import { Dialog } from './Shared'
import './demo.css'

const icons = [ListChecks, CalendarDays, Timer, ChartNoAxesColumn]
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

function useTimer() {
  const [length, setLength] = useState(25)
  const [seconds, setSeconds] = useState(25 * 60)
  const [deadline, setDeadline] = useState(0)
  useEffect(() => {
    if (!deadline) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setSeconds(remaining)
      if (remaining === 0) setDeadline(0)
    }
    const id = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [deadline])
  function reset(minutes: number) {
    setLength(minutes)
    setSeconds(minutes * 60)
    setDeadline(0)
  }
  function toggle() {
    if (deadline) {
      setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
      setDeadline(0)
    } else {
      const duration = seconds || length * 60
      setSeconds(duration)
      setDeadline(Date.now() + duration * 1000)
    }
  }
  return { length, seconds, reset, toggle, running: !!deadline }
}

function useQuickAdd({
  selected,
  today,
  add,
  input,
  tasks,
}: {
  tasks: Task[]
  selected: Date
  today: Date
  add: (task: Task) => void
  input: React.RefObject<HTMLTextAreaElement | null>
}) {
  const { t } = useApp()
  const [draft, setText] = useState<string | null>(null)
  const text = draft ?? t.example
  const [error, setError] = useState(false)
  const [receipt, setAdded] = useState<Task | null>(null)
  const added = receipt && tasks.some((item) => item.id === receipt.id) ? receipt : null
  const [typing, setTyping] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (!typing) return
    const id = setTimeout(() => setTyping(false), 2400)
    return () => clearTimeout(id)
  }, [typing])
  function submit(e: FormEvent) {
    e.preventDefault()
    const parsed = parseTask(text, today, selected)
    if (!parsed) {
      setError(true)
      input.current?.focus()
      return
    }
    const task = { ...parsed, id: Date.now() }
    setError(false)
    setText('')
    input.current?.blur()
    setAdded(task)
    add(task)
  }
  function edit() {
    setAdded(null)
    setTyping(false)
    input.current?.focus()
  }
  const date =
    added?.date === dateKey(today)
      ? t.today
      : added?.date === dateKey(shift(today, 1))
        ? t.tomorrow
        : added
          ? dayLabel(new Date(added.date + 'T12:00:00'), t.locale)
          : ''
  return (
    <form className={'quick glass ' + (added ? 'success' : '')} onSubmit={submit}>
      {added && (
        <div className="receipt" role="status">
          <strong>
            <Check size={16} />
            {t.sent}
          </strong>
          <b>{added.title}</b>
          <small>
            {date} · {added.time} {added.tag && ' · #' + added.tag} · {t.priority[added.priority]}
          </small>
          <button type="button" aria-label={t.again} title={t.again} onClick={edit}>
            <Plus size={20} />
          </button>
        </div>
      )}
      <div className="compose">
        <label htmlFor="quick-task">
          <Sparkles size={16} />
          {t.quick}
        </label>
        <div className="entry">
          <textarea
            enterKeyHint="done"
            id="quick-task"
            ref={input}
            rows={2}
            value={text}
            maxLength={90}
            placeholder={t.example}
            aria-label={t.add}
            aria-invalid={error}
            spellCheck="false"
            tabIndex={added ? -1 : 0}
            className={typing ? 'typing' : ''}
            onFocus={(e) => {
              setAdded(null)
              setTyping(false)
              if (e.currentTarget.value === t.example) e.currentTarget.select()
            }}
            onChange={(e) => {
              setError(false)
              setText(e.target.value)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit(e)
            }}
          />
          <button aria-label={t.add} title={t.add} type="submit" disabled={!!added}>
            <ArrowUp size={20} />
          </button>
        </div>
        {error && <small role="alert">{t.invalid}</small>}
      </div>
    </form>
  )
}

export function Demo() {
  const { ready, t } = useApp()
  // The initial HTML is independent of the visitor's clock, time zone and motion settings.
  if (!ready)
    return (
      <div id="demo" className="showcase demo-preview">
        <div className="device-frame">
          <div className="phone">
            <img
              className="display"
              src="/dailyplanner/tasks.jpg"
              alt={t.screenshots[0]}
              width="1152"
              height="2560"
            />
          </div>
        </div>
      </div>
    )
  return <LiveDemo />
}

function LiveDemo() {
  const { t } = useApp()
  const [today] = useState(() => shift(new Date(), 0))
  const [selected, select] = useState(today)
  const [month, setMonth] = useState(today)
  const [tasks, setTasks] = useState(() => initialTasks(today))
  const [manualTab, setTab] = useState<number | null>(null)
  const [showStats, setShowStats] = useState(false)
  const tab = manualTab ?? (showStats ? 3 : 0)
  const [expandedHeight, setExpandedHeight] = useState(0)
  const demo = useRef<HTMLDivElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  function expand() {
    setTab(tab)
    setExpandedHeight(demo.current!.offsetHeight)
  }
  useEffect(() => {
    const viewport = window.visualViewport
    const panel = demo.current?.querySelector('dialog')
    if (!expandedHeight || !viewport || !panel) return
    // Keep the task editor inside the visible area when the software keyboard opens.
    function fit() {
      panel!.style.setProperty('--demo-height', viewport!.height + 'px')
      panel!.style.setProperty('--demo-top', viewport!.offsetTop + 'px')
    }
    fit()
    viewport.addEventListener('resize', fit)
    viewport.addEventListener('scroll', fit)
    return () => {
      viewport.removeEventListener('resize', fit)
      viewport.removeEventListener('scroll', fit)
    }
  }, [expandedHeight])
  function minimize() {
    setExpandedHeight(0)
    requestAnimationFrame(() => expandButton.current?.focus({ preventScroll: true }))
  }
  const [time, setTime] = useState(() => new Date())
  const timer = useTimer()
  const input = useRef<HTMLTextAreaElement>(null)
  const phone = useRef<HTMLDivElement>(null)
  const drag = useRef<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const date = dateKey(selected)
  const current = tasks.filter((task) => task.date === date)
  const completed = current.filter((task) => task.done).length
  const percent = current.length ? Math.round((100 * completed) / current.length) : 0
  const week = range(7).map((i) => shift(weekStart(selected), i))
  const weekTasks = tasks.filter((task) => task.date >= dateKey(week[0]) && task.date <= dateKey(week[6]))
  const calendarStart = weekStart(new Date(month.getFullYear(), month.getMonth(), 1))
  const title = (task: Task) => (task.sample === undefined ? task.title : t.tasks[task.sample])
  const timerLabel = timer.running ? t.pause : t.start
  const TimerIcon = timer.running ? Pause : Play
  useEffect(() => {
    const id = window.setInterval(() => setTime(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    const element = demo.current!
    const media = matchMedia(
      '(min-width:1001px) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
    )
    let previous = -1
    function scroll() {
      if (!media.matches) return
      const fraction = Math.min(1, Math.max(0, scrollY / (element.offsetHeight * 0.48)))
      if (fraction === previous) return
      previous = fraction
      element.style.setProperty('--lean', String(1 - fraction))
      setShowStats(fraction > 0.58)
    }
    function update() {
      window.removeEventListener('scroll', scroll)
      if (media.matches) {
        window.addEventListener('scroll', scroll, { passive: true })
        scroll()
      } else {
        previous = -1
        element.style.removeProperty('--lean')
        setShowStats(false)
      }
    }
    update()
    media.addEventListener('change', update)
    return () => {
      media.removeEventListener('change', update)
      window.removeEventListener('scroll', scroll)
    }
  }, [])
  function changeDay(d: Date) {
    select(d)
    setMonth(d)
    setTab(0)
    list.current?.scrollTo(0, 0)
  }
  function add(task: Task) {
    setTasks((prev) => [task, ...prev])
    changeDay(new Date(task.date + 'T12:00:00'))
  }
  function startDrag(e: PointerEvent<HTMLDivElement>) {
    if (expandedHeight || (e.target as Element).closest('button, textarea') || !e.isPrimary || e.button !== 0)
      return
    drag.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (drag.current === null || !e.isPrimary) return
    const angle = Math.max(-25, Math.min(25, (e.clientX - drag.current) * 0.18))
    phone.current?.style.setProperty('--tilt', angle + 'deg')
  }
  function stopDrag() {
    drag.current = null
    phone.current?.style.removeProperty('--tilt')
  }
  const quickAdd = useQuickAdd({ tasks, input, selected, today, add })
  const content = (
    <>
      {!expandedHeight && (
        <button
          ref={expandButton}
          className="expand-demo"
          aria-label={t.live + ' · ' + t.fullDemo}
          aria-haspopup="dialog"
          title={t.fullDemo}
          onClick={expand}
        >
          <i aria-hidden="true" />
          {t.live}
          <Maximize2 size={16} />
        </button>
      )}
      <div className="device-frame">
        <div
          className="phone"
          ref={phone}
          onPointerDown={startDrag}
          onPointerMove={tilt}
          onLostPointerCapture={stopDrag}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
        >
          <div className="display">
            <div className="phone-status" aria-hidden="true">
              <span>{time.toTimeString().slice(0, 5)}</span>
              <i />
              <div>
                <Signal size={12} />
                <Wifi size={13} />
                <BatteryFull size={16} />
              </div>
            </div>
            <div className="phone-title">
              <img src="/dailyplanner/icon.svg" alt="" />
              DailyPlanner
              <button aria-label={t.quick} title={t.add} onClick={() => input.current?.focus()}>
                <Plus size={18} />
              </button>
            </div>
            <div className="app-view" key={tab}>
              {tab === 0 && (
                <>
                  <div className="day-title">
                    <b>
                      {date === dateKey(today)
                        ? t.today
                        : date === dateKey(shift(today, 1))
                          ? t.tomorrow
                          : t.demoTabs[0]}
                    </b>
                    <span>{dayLabel(selected, t.locale)}</span>
                  </div>
                  <div className="week">
                    {week.map((day, i) => (
                      <button
                        key={i}
                        aria-label={dayLabel(day, t.locale)}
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
                    <div
                      className="ring"
                      style={{ background: 'conic-gradient(#5ce7bc ' + percent + '%,#ffffff22 0)' }}
                    >
                      <b>{percent}%</b>
                    </div>
                  </div>
                  <div className="task-list" ref={list} key={date} aria-live="polite">
                    {current.map((task) => (
                      <div
                        className={
                          'task level' + task.priority + (task.sample === undefined ? ' inserted' : '')
                        }
                        key={task.id}
                      >
                        <button
                          aria-pressed={task.done}
                          onClick={() =>
                            setTasks((prev) =>
                              prev.map((a) => (a.id === task.id ? { ...a, done: !a.done } : a)),
                            )
                          }
                        >
                          <i>{task.done && <Check size={12} strokeWidth={3} />}</i>
                          <span>
                            <b title={title(task)}>{title(task)}</b>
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
                            onClick={() => setTasks((prev) => prev.filter((a) => a.id !== task.id))}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                    {!current.length && (
                      <div className="empty-day">
                        {t.empty}
                        <button onClick={() => input.current?.focus()}>
                          <Plus size={14} />
                          {t.add}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
              {tab === 1 && (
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
                  <div>
                    {t.days.map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                    {range(42).map((i) => {
                      const day = shift(calendarStart, i)
                      const key = dateKey(day)
                      return (
                        <button
                          aria-label={dayLabel(day, t.locale)}
                          aria-pressed={key === date}
                          key={key}
                          className={
                            (month.getMonth() === day.getMonth() ? '' : 'outside ') +
                            (tasks.some((a) => a.date === key) ? 'has-task' : '')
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
              )}
              {tab === 2 && (
                <div className="focus-view">
                  <h3>Pomodoro</h3>
                  <div className="modes">
                    {[25, 5, 15].map((m) => (
                      <button key={m} aria-pressed={m === timer.length} onClick={() => timer.reset(m)}>
                        {m} {t.minutes}
                      </button>
                    ))}
                  </div>
                  <div
                    className="ring"
                    style={{
                      background:
                        'conic-gradient(#a396ff ' + timer.seconds / (timer.length * 0.6) + '%,#ffffff15 0)',
                    }}
                  >
                    <b>{clockText(timer.seconds)}</b>
                  </div>
                  <div>
                    <button onClick={timer.toggle}>
                      <TimerIcon size={15} />
                      {timerLabel}
                    </button>
                    <button aria-label={t.reset} onClick={() => timer.reset(timer.length)}>
                      <RotateCcw size={16} />
                    </button>
                  </div>
                </div>
              )}
              {tab === 3 && (
                <div className="stats-view">
                  <h3>{t.week}</h3>
                  <div className="chart">
                    {week.map((day, i) => {
                      const list = tasks.filter((a) => a.date === dateKey(day))
                      const n = list.filter((a) => a.done).length
                      return (
                        <button
                          key={i}
                          aria-label={dayLabel(day, t.locale) + ', ' + n + '/' + list.length}
                          onClick={() => changeDay(day)}
                        >
                          <b>{n}</b>
                          <i style={{ height: Math.max(3, (n / Math.max(1, list.length)) * 100) + '%' }} />
                          {t.days[i]}
                        </button>
                      )
                    })}
                  </div>
                  <p>
                    {t.total}
                    <b>
                      {weekTasks.filter((task) => task.done).length}/{weekTasks.length}
                    </b>
                  </p>
                  <button onClick={() => changeDay(today)}>{t.today}</button>
                </div>
              )}
            </div>
            <div className="tabbar">
              {icons.map((Icon, i) => (
                <button aria-pressed={tab === i} key={i} onClick={() => setTab(i)}>
                  <Icon />
                  {t.demoTabs[i]}
                </button>
              ))}
            </div>
            <div className="chin" />
          </div>
        </div>
      </div>
      <button
        className="mini-timer glass"
        onClick={timer.toggle}
        aria-label={'Pomodoro · ' + timerLabel}
        title={timerLabel}
      >
        <span>
          <TimerIcon size={17} fill="currentColor" />
        </span>
        <div>
          <small>{timer.seconds ? 'Pomodoro' : t.ended}</small>
          <strong>{clockText(timer.seconds)}</strong>
        </div>
      </button>
      {quickAdd}
      <div className="live">
        <i />
        {t.live}
        <span />
        DailyPlanner
      </div>
    </>
  )
  function takeControl() {
    if (manualTab === null) setTab(tab)
  }
  return (
    <div
      id="demo"
      ref={demo}
      className={'showcase view-' + tab}
      role="region"
      aria-label={t.demo}
      onPointerDownCapture={takeControl}
      onFocusCapture={takeControl}
      style={{ height: expandedHeight || undefined }}
    >
      {expandedHeight ? (
        <Dialog title={t.live + ' · DailyPlanner'} close={minimize}>
          <div className="demo-full">{content}</div>
        </Dialog>
      ) : (
        content
      )}
    </div>
  )
}
