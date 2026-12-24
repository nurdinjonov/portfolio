import { useEffect, useState } from 'react'
import { dateKey, localDate } from '../utils/planner'

// Store civil dates, not instants. Crossing a time zone must not move a saved task.
export function useLocalDay() {
  const [key, setKey] = useState(() => dateKey(new Date()))
  useEffect(() => {
    let id = 0
    function sync() {
      clearTimeout(id)
      if (document.hidden) return
      const now = new Date()
      setKey(dateKey(now))
      // Resync at the next minute even if the system time zone changes.
      id = window.setTimeout(sync, 60000 - (now.getTime() % 60000))
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('focus', sync)
    window.addEventListener('pageshow', sync)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('focus', sync)
      window.removeEventListener('pageshow', sync)
    }
  }, [])
  return localDate(key)
}
