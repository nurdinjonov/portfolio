import { memo, useEffect, useState } from 'react'

// Isolate the status clock so minute changes never render the calendar or task list.
export const StatusClock = memo(function StatusClock() {
  const [time, setTime] = useState(() => new Date().toTimeString().slice(0, 5))
  useEffect(() => {
    let id = 0
    function sync() {
      clearTimeout(id)
      if (document.hidden) return
      setTime(new Date().toTimeString().slice(0, 5))
      id = window.setTimeout(sync, 60000 - (Date.now() % 60000))
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return <span>{time}</span>
})
