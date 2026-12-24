import { lazy, useState, useEffect, useRef, type MouseEvent } from 'react'
import {
  ArrowUpRight,
  ChevronDown,
  Globe,
  Menu,
  X,
  Check,
  House,
  Layers3,
  CodeXml,
  UserRound,
  Send,
} from 'lucide-react'
import { languages, type Language } from '../../locales/index'
import { paths } from '../../seo/site'
import { useApp } from '../../context/language'
import { Brand, Dialog, OptionalFeature } from '../common/Shared'
const Terminal = lazy(() =>
  import('../../features/terminal/Terminal').then(({ Terminal }) => ({ default: Terminal })),
)

const dockItems = [
  ['home', House],
  ['projects', Layers3],
  ['skills', CodeXml],
  ['about', UserRound],
  ['contact', Send],
] as const

export function Navbar() {
  const { t, lang, setLang, ready } = useApp()
  const [open, setOpen] = useState<'language' | 'menu' | null>(null)
  const [active, setActive] = useState('')
  const [compact, setCompact] = useState(false)
  const [hideDock, setHideDock] = useState(false)
  const dock = useRef<HTMLElement>(null)
  const ref = useRef<HTMLElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const taps = useRef<number[]>([])
  const [terminal, setTerminal] = useState(false)
  function tapLogo(event: MouseEvent<HTMLAnchorElement>) {
    const now = performance.now()
    taps.current = [...taps.current.filter((time) => now - time < 1400), now]
    if (taps.current.length >= 3) {
      event.preventDefault()
      taps.current = []
      event.currentTarget.focus({ preventScroll: true })
      setTerminal(true)
    }
  }
  const languageButton = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const items = ['projects', 'skills', 'about'] as const
  useEffect(() => {
    const sections = [...document.querySelectorAll('main section[id]')]
    const mobile = matchMedia('(max-width: 900px)')
    const protectedAreas = document.querySelectorAll<HTMLElement>(
      '.project-actions, .more, .gallery-caption, .tech-list > div > div, .tech-use, .invitation .actions, footer > *',
    )
    let lastY = scrollY
    let idle = 0
    let frame = 0
    function overlapsActions() {
      const nav = dock.current
      if (!nav || !mobile.matches) return false
      // offsetTop excludes the slide-out animation, so the hit area stays stable when hidden.
      const top = nav.offsetTop - 10
      const bottom = nav.offsetTop + nav.offsetHeight + 10
      for (const area of protectedAreas) {
        if (area.hidden) continue
        const rect = area.getBoundingClientRect()
        if (rect.bottom > top && rect.top < bottom) return true
      }
      return false
    }
    function update() {
      frame = 0
      if (mobile.matches) {
        const down = scrollY > lastY + 1
        const focused = dock.current?.matches(':focus-visible, :has(:focus-visible)')
        clearTimeout(idle)
        setHideDock(!focused && (down || overlapsActions()))
        if (down) idle = window.setTimeout(() => setHideDock(overlapsActions()), 350)
      } else {
        setHideDock(false)
      }
      lastY = scrollY
      const range = document.documentElement.scrollHeight - innerHeight
      const fraction = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0
      setCompact(window.scrollY > 36)
      const current = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.35).at(-1)
      if (progress.current) progress.current.style.transform = 'scaleX(' + fraction + ')'
      setActive(scrollY >= range - 4 ? 'contact' : (current?.id ?? ''))
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onScroll)
    observer?.observe(document.body)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      observer?.disconnect()
      clearTimeout(idle)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [lang])
  useEffect(() => {
    if (!open) return
    const mobile = matchMedia('(max-width: 900px)')
    const dismiss = () => setOpen(null)
    function outside(e: Event) {
      const target = e.target
      if (!(target instanceof Element)) return
      const area = open === 'language' ? '.lang' : '.hamburger, .mobile-nav'
      if (!target.closest(area)) dismiss()
    }
    mobile.addEventListener('change', dismiss)
    window.addEventListener('popstate', dismiss)
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      setOpen(null)
      ;(open === 'language' ? languageButton : menuButton).current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      mobile.removeEventListener('change', dismiss)
      window.removeEventListener('popstate', dismiss)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  const navLinks = items.map((id) => (
    <a key={id} aria-current={id === active ? 'location' : undefined} href={'#' + id}>
      {t[id]}
    </a>
  ))
  const contact = (
    <a href="#contact" className="nav-contact">
      {t.contact}
      <ArrowUpRight size={16} />
    </a>
  )
  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <header
        className={'site-header ' + (compact || open ? 'compact' : '')}
        ref={ref}
        onKeyDown={(event) => {
          if (!open || !(event.target instanceof Element)) return
          const popover = event.target.closest('.popover')
          if (!popover) return
          const links = Array.from(popover.querySelectorAll('a'))
          const index = links.findIndex((link) => link === event.target)
          if (index === -1) return
          const keys: Record<string, number> = {
            ArrowDown: (index + 1) % links.length,
            ArrowUp: (index + links.length - 1) % links.length,
            Home: 0,
            End: links.length - 1,
          }
          const next = keys[event.key]
          if (next === undefined) return
          event.preventDefault()
          links[next]?.focus()
        }}
        onClick={(e) => {
          const link = (e.target as Element).closest('a')
          if (!link) return
          setOpen(null)
          if (link.hash && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
            const target = document.getElementById(link.hash.slice(1))
            if (target) {
              target.tabIndex = -1
              target.focus({ preventScroll: true })
            }
          }
        }}
      >
        <div className="wrap header-row">
          <Brand onClick={tapLogo} />
          <nav aria-label={t.menu} className="desktop-nav">
            {navLinks}
          </nav>
          <div className="nav-actions">
            <details className="lang" open={open === 'language'}>
              <summary
                className="language"
                ref={languageButton}
                aria-label={t.lang + ' · ' + lang.toUpperCase()}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowDown') return
                  event.preventDefault()
                  setOpen('language')
                  requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('.lang a')?.focus())
                }}
                onClick={(event) => {
                  event.preventDefault()
                  setOpen(open === 'language' ? null : 'language')
                }}
              >
                <Globe size={16} />
                {lang.toUpperCase()}
                <ChevronDown size={14} />
              </summary>
              <nav className="popover" aria-label={t.lang}>
                {(Object.keys(languages) as Language[]).map((l) => (
                  <a
                    key={l}
                    href={paths[l]}
                    lang={l}
                    hrefLang={l}
                    aria-current={l === lang ? 'page' : undefined}
                    onClick={(event) => {
                      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
                      event.preventDefault()
                      setLang(l)
                      setOpen(null)
                      languageButton.current?.focus()
                    }}
                  >
                    {languages[l]}
                    {l === lang && <Check size={16} />}
                  </a>
                ))}
              </nav>
            </details>
            {contact}
            {!ready ? (
              <details className="fallback-menu">
                <summary className="icon-button" aria-label={t.menu}>
                  <Menu />
                </summary>
                <nav className="mobile-nav popover" aria-label={t.menu}>
                  {navLinks}
                  {contact}
                </nav>
              </details>
            ) : (
              <button
                aria-controls="mobile-links"
                className="hamburger icon-button"
                aria-label={t.menu}
                aria-expanded={open === 'menu'}
                ref={menuButton}
                onKeyDown={(event) => {
                  // WebKit can skip anchors when tabbing through controls.
                  const tabIntoMenu = open === 'menu' && event.key === 'Tab' && !event.shiftKey
                  if (!tabIntoMenu && event.key !== 'ArrowDown') return
                  event.preventDefault()
                  setOpen('menu')
                  requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('#mobile-links a')?.focus())
                }}
                onClick={() => setOpen(open === 'menu' ? null : 'menu')}
              >
                {open === 'menu' ? <X /> : <Menu />}
              </button>
            )}
          </div>
          {ready && (
            <nav id="mobile-links" aria-label={t.menu} className="mobile-nav popover" inert={open !== 'menu'}>
              {navLinks}
              {contact}
            </nav>
          )}
        </div>
        <div className="reading-progress" ref={progress} aria-hidden="true" />
      </header>
      <nav
        ref={dock}
        className="dock"
        aria-label={t.menu}
        inert={!!open || !active || active === 'home' || hideDock}
      >
        {dockItems.map(([id, Icon]) => (
          <a
            key={id}
            href={'#' + id}
            aria-label={t[id]}
            aria-current={id === active ? 'location' : undefined}
          >
            <Icon size={19} />
            {id === active && <span>{t[id]}</span>}
          </a>
        ))}
      </nav>
      {terminal && (
        <OptionalFeature
          fallback={
            <Dialog title="Terminal" close={() => setTerminal(false)}>
              <p>{t.unavailable}</p>
            </Dialog>
          }
        >
          <Terminal close={() => setTerminal(false)} />
        </OptionalFeature>
      )}
    </>
  )
}
