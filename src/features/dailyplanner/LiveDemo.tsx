import { useRef, useState } from 'react'
import {
  BatteryFull,
  CalendarDays,
  ChartNoAxesColumn,
  ListChecks,
  Maximize2,
  Plus,
  Signal,
  Timer,
  Wifi,
} from 'lucide-react'
import { planner } from '../../data/projects'
import { useApp } from '../../context/language'
import { Dialog } from '../../components/common/Shared'
import { Calendar } from './components/Calendar'
import { QuickAdd } from './components/QuickAdd'
import { Statistics } from './components/Statistics'
import { StatusClock } from './components/StatusClock'
import { TaskList } from './components/TaskList'
import { FocusTimer, MiniTimer } from './components/Timer'
import { tabs, useDemoDisplay } from './hooks/useDemoDisplay'
import { usePhoneTilt } from './hooks/usePhoneTilt'
import { useQuickAdd } from './hooks/useQuickAdd'
import { useTimer } from './hooks/useTimer'
import { useLocalDay } from './hooks/useLocalDay'
import { dateKey, initialTasks, localDate } from './utils/planner'
import type { Task } from './types'

const navigation = [
  { id: tabs.tasks, Icon: ListChecks },
  { id: tabs.calendar, Icon: CalendarDays },
  { id: tabs.focus, Icon: Timer },
  { id: tabs.statistics, Icon: ChartNoAxesColumn },
]

export default function LiveDemo() {
  const { t } = useApp()
  const today = useLocalDay()
  const [selectedKey, select] = useState<string | null>(null)
  const [monthKey, setMonth] = useState<string | null>(null)
  const selected = selectedKey ? localDate(selectedKey) : today
  const month = monthKey ? localDate(monthKey) : selected
  const [tasks, setTasks] = useState(() => initialTasks(today))
  const { demo, expandButton, expandedHeight, expand, minimize, tab, setTab } = useDemoDisplay()
  const { phone, startDrag, tilt, stopDrag } = usePhoneTilt(!!expandedHeight)
  const timer = useTimer()
  const input = useRef<HTMLTextAreaElement>(null)
  const list = useRef<HTMLDivElement>(null)
  function changeDay(d: Date) {
    const keyboard = demo.current?.querySelector('.app-view button:focus-visible')
    select(dateKey(d) === dateKey(today) ? null : dateKey(d))
    setMonth(null)
    setTab(tabs.tasks)
    list.current?.scrollTo(0, 0)
    if (keyboard)
      requestAnimationFrame(() =>
        demo.current
          ?.querySelector<HTMLButtonElement>('.week button[aria-pressed=true]')
          ?.focus({ preventScroll: true }),
      )
  }
  function openEditor() {
    setTab(tabs.tasks)
    requestAnimationFrame(() => input.current?.focus())
  }
  function add(task: Task) {
    setTasks((prev) => [task, ...prev])
    changeDay(localDate(task.date))
  }
  function toggleTask(id: number) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
  }
  function removeTask(id: number) {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }
  const dayProps = { selected, today, tasks, changeDay }
  // Keep the draft and timer alive when the demo moves into the dialog.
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
              <StatusClock />
              <i />
              <div>
                <Signal size={12} />
                <Wifi size={13} />
                <BatteryFull size={16} />
              </div>
            </div>
            <div className="phone-title">
              <img src={planner.icon} alt="" />
              {planner.shortName}
              <button aria-label={t.quick} title={t.add} onClick={openEditor}>
                <Plus size={18} />
              </button>
            </div>
            <div className="app-view" key={tab}>
              {tab === tabs.tasks && (
                <TaskList
                  {...dayProps}
                  list={list}
                  onAdd={openEditor}
                  onToggle={toggleTask}
                  onRemove={removeTask}
                />
              )}
              {tab === tabs.calendar && (
                <Calendar {...dayProps} month={month} setMonth={(day) => setMonth(dateKey(day))} />
              )}
              {tab === tabs.focus && <FocusTimer timer={timer} />}
              {tab === tabs.statistics && <Statistics {...dayProps} />}
            </div>
            <div className="tabbar">
              {navigation.map(({ Icon, id }) => (
                <button
                  aria-pressed={tab === id}
                  key={id}
                  onClick={() => setTab(id)}
                  onKeyDown={(event) => {
                    if (event.altKey || event.ctrlKey || event.metaKey) return
                    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
                    if (!delta) return
                    event.preventDefault()
                    const next = (id + delta + navigation.length) % navigation.length
                    const button = event.currentTarget.parentElement?.querySelectorAll('button')[next]
                    button?.focus({ preventScroll: true })
                    button?.click()
                  }}
                >
                  <Icon />
                  {t.demoTabs[id]}
                </button>
              ))}
            </div>
            <div className="chin" />
          </div>
        </div>
      </div>
      <MiniTimer timer={timer} />
      <QuickAdd {...quickAdd} />
      <div className="live">
        <i />
        {t.live}
        <span />
        {planner.shortName}
      </div>
    </>
  )
  return (
    <div
      id="demo"
      ref={demo}
      className={'showcase view-' + tab}
      role="region"
      aria-label={t.demo}
      style={{ height: expandedHeight || undefined }}
    >
      {expandedHeight ? (
        <Dialog title={t.live + ' · ' + planner.shortName} close={minimize}>
          <div className="demo-full">{content}</div>
        </Dialog>
      ) : (
        content
      )}
    </div>
  )
}
