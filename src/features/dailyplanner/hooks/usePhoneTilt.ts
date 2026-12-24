import { useRef, type PointerEvent } from 'react'

const maxTilt = 25

export function usePhoneTilt(expanded: boolean) {
  const phone = useRef<HTMLDivElement>(null)
  const drag = useRef<number | null>(null)
  function startDrag(e: PointerEvent<HTMLDivElement>) {
    if (
      expanded ||
      !e.isPrimary ||
      e.button !== 0 ||
      (e.target as Element).closest('button, textarea, .task-list') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    drag.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (drag.current === null || !e.isPrimary) return
    const angle = Math.max(-maxTilt, Math.min(maxTilt, (e.clientX - drag.current) * 0.18))
    phone.current?.style.setProperty('--tilt', angle + 'deg')
  }
  function stopDrag() {
    drag.current = null
    phone.current?.style.removeProperty('--tilt')
  }
  return { phone, startDrag, tilt, stopDrag }
}
