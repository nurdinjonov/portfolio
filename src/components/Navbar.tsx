import { useState, useEffect, useRef, type MouseEvent } from 'react'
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
import { languages, type Language } from '../data/translations'
import { paths } from '../data/site'
import { useApp } from '../context/language'
import { Brand } from './Shared'
import { Terminal } from './Terminal'

const dockItems = [
  ['home', House],
  ['projects', Layers3],
  ['skills', CodeXml],
  ['about', UserRound],
  ['contact', Send],
] as const

export function Navbar() {
  const { t, lang, setLang } = useApp()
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
      setTerminal(true)
    }
  }
  const languageButton = useRef<HTMLButtonElement>(null)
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
      if (progress.current) progress.current.style.transform = 'scaleX(' + fraction + ')'
      setCompact(window.scrollY > 36)
      const current = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.35).at(-1)
      setActive(scrollY >= range - 4 ? 'contact' : (current?.id ?? ''))
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(onScroll)
    observer.observe(document.body)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      observer.disconnect()
      clearTimeout(idle)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [lang])
  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!ref.current?.contains(e.target as Node)) setOpen(null)
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      setOpen(null)
      ;(open === 'language' ? languageButton : menuButton).current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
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
        onClick={(e) => {
          if ((e.target as Element).closest('a')) setOpen(null)
        }}
      >
        <div className="wrap header-row">
          <Brand onClick={tapLogo} />
          <nav className="desktop-nav">{navLinks}</nav>
          <div className="nav-actions">
            <div className="lang">
              <button
                className="language"
                ref={languageButton}
                aria-label={t.lang + ' · ' + lang.toUpperCase()}
                aria-expanded={open === 'language'}
                onClick={() => setOpen(open === 'language' ? null : 'language')}
              >
                <Globe size={16} />
                {lang.toUpperCase()}
                <ChevronDown size={14} />
              </button>
              {open === 'language' && (
                <div className="popover">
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
                </div>
              )}
            </div>
            {contact}
            <button
              className="hamburger icon-button"
              aria-label={t.menu}
              aria-expanded={open === 'menu'}
              ref={menuButton}
              onClick={() => setOpen(open === 'menu' ? null : 'menu')}
            >
              {open === 'menu' ? <X /> : <Menu />}
            </button>
          </div>
          <nav aria-label={t.menu} className="mobile-nav popover" inert={open !== 'menu'}>
            {navLinks}
            {contact}
          </nav>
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
      {terminal && <Terminal close={() => setTerminal(false)} />}
    </>
  )
}
