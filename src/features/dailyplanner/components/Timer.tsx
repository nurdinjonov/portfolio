import { Pause, Play, RotateCcw } from 'lucide-react'
import { useApp } from '../../../context/language'
import { clockText } from '../utils/planner'
import { durations, type useTimer } from '../hooks/useTimer'

type TimerProps = { timer: ReturnType<typeof useTimer> }
const timerName = 'Pomodoro'

export function FocusTimer({ timer }: TimerProps) {
  const { t } = useApp()
  const timerLabel = timer.running ? t.pause : t.start
  const TimerIcon = timer.running ? Pause : Play
  return (
    <div className="focus-view">
      <h2 role="status">{timer.seconds ? timerName : t.ended}</h2>
      <div className="modes">
        {durations.map((m) => (
          <button key={m} aria-pressed={m === timer.length} onClick={() => timer.reset(m)}>
            {m} {t.minutes}
          </button>
        ))}
      </div>
      <div
        className="ring"
        style={{
          background:
            'conic-gradient(#a396ff ' + (timer.seconds * 100) / (timer.length * 60) + '%,#ffffff15 0)',
        }}
      >
        <b role="timer" aria-live="off">
          {clockText(timer.seconds)}
        </b>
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
  )
}

export function MiniTimer({ timer }: TimerProps) {
  const { t } = useApp()
  const timerLabel = timer.running ? t.pause : t.start
  const TimerIcon = timer.running ? Pause : Play
  const label = timer.seconds ? timerName : t.ended
  return (
    <button
      className="mini-timer glass"
      onClick={timer.toggle}
      aria-description={timerLabel}
      aria-pressed={timer.running}
      title={timerLabel}
    >
      <span>
        <TimerIcon size={17} fill="currentColor" />
      </span>
      <div>
        <small>{label}</small>
        <strong>{clockText(timer.seconds)}</strong>
      </div>
    </button>
  )
}
