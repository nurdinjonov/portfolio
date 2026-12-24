import { useEffect, useRef, useState } from 'react'

// Keep these numeric IDs in sync with the view-* CSS selectors and demoTabs.
export const tabs = { tasks: 0, calendar: 1, focus: 2, statistics: 3 } as const
type Tab = (typeof tabs)[keyof typeof tabs]

const scrollRange = 0.48

export function useDemoDisplay() {
  const [tab, setTab] = useState<Tab>(tabs.tasks)
  const [expandedHeight, setExpandedHeight] = useState(0)
  const demo = useRef<HTMLDivElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  function expand() {
    setExpandedHeight(demo.current?.offsetHeight ?? 0)
  }
  useEffect(() => {
    const viewport = window.visualViewport
    const panel = demo.current?.querySelector('dialog')
    if (!expandedHeight || !viewport || !panel) return
    // Keep the task editor inside the visible area when the software keyboard opens.
    const fit = () => {
      panel.style.setProperty('--demo-height', viewport.height + 'px')
      panel.style.setProperty('--demo-top', viewport.offsetTop + 'px')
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
  useEffect(() => {
    const element = demo.current
    if (!element) return
    const media = matchMedia(
      '(min-width:1001px) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
    )
    let previous = -1
    const scroll = () => {
      if (!media.matches) return
      const fraction = Math.min(1, Math.max(0, scrollY / (element.offsetHeight * scrollRange)))
      if (fraction === previous) return
      previous = fraction
      element.style.setProperty('--lean', String(1 - fraction))
    }
    const update = () => {
      window.removeEventListener('scroll', scroll)
      if (media.matches) {
        window.addEventListener('scroll', scroll, { passive: true })
        scroll()
      } else {
        previous = -1
        element.style.removeProperty('--lean')
      }
    }
    update()
    media.addEventListener('change', update)
    return () => {
      media.removeEventListener('change', update)
      window.removeEventListener('scroll', scroll)
    }
  }, [])
  return { demo, expandButton, expandedHeight, expand, minimize, tab, setTab }
}
