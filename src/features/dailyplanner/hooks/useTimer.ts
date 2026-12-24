import { useEffect, useRef, useState } from 'react'

export const durations = [25, 5, 15] as const
type Duration = (typeof durations)[number]

export function useTimer() {
  const [length, setLength] = useState<Duration>(durations[0])
  const [seconds, setSeconds] = useState(durations[0] * 60)
  // Keep milliseconds while paused so repeated pauses cannot extend the session.
  const pausedMs = useRef(durations[0] * 60000)
  const [deadline, setDeadline] = useState(0)
  useEffect(() => {
    if (!deadline) return
    let id = 0
    const tick = () => {
      clearTimeout(id)
      if (document.hidden) return
      const ms = Math.max(0, deadline - Date.now())
      setSeconds(Math.ceil(ms / 1000))
      if (ms === 0) {
        pausedMs.current = 0
        setDeadline(0)
      } else id = window.setTimeout(tick, ms % 1000 || 1000)
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('pageshow', tick)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('pageshow', tick)
    }
  }, [deadline])
  function reset(minutes: Duration) {
    pausedMs.current = minutes * 60000
    setLength(minutes)
    setSeconds(minutes * 60)
    setDeadline(0)
  }
  function toggle() {
    if (deadline) {
      pausedMs.current = Math.max(0, deadline - Date.now())
      setSeconds(Math.ceil(pausedMs.current / 1000))
      setDeadline(0)
    } else {
      const duration = pausedMs.current || length * 60000
      setSeconds(Math.ceil(duration / 1000))
      setDeadline(Date.now() + duration)
    }
  }
  return { length, seconds, reset, toggle, running: !!deadline }
}
