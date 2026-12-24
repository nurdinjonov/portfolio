import { Component, Suspense, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { X, Send } from 'lucide-react'
import githubIcon from 'devicon/icons/github/github-original.svg'
import linkedinIcon from 'devicon/icons/linkedin/linkedin-plain.svg'
import { author, links } from '../../data/profile'
import { useApp } from '../../context/language'

export class RenderBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    if (this.state.failed) return this.props.fallback ?? null
    return this.props.children
  }
}

// A failed optional chunk should leave the rest of the page usable.
export function OptionalFeature({
  children,
  fallback,
  pending,
}: {
  children: ReactNode
  fallback?: ReactNode
  pending?: ReactNode
}) {
  return (
    <RenderBoundary fallback={fallback}>
      <Suspense fallback={pending ?? null}>{children}</Suspense>
    </RenderBoundary>
  )
}

export function LoadingStatus() {
  const { t } = useApp()
  return (
    <span role="status" className="loading-status">
      {t.loading}
    </span>
  )
}

export function Brand({
  href = '#home',
  onClick,
}: {
  href?: string
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}) {
  return (
    <a className="brand" onClick={onClick} href={href} aria-label={author}>
      <span>&gt;</span>nurdinjonov<span>_</span>
    </a>
  )
}

export function GithubIcon() {
  return <img width="20" height="20" src={githubIcon} className="github-icon" alt="" />
}
export function Socials() {
  return (
    <div className="socials">
      <a href={links.github} target="_blank" rel="noopener noreferrer">
        <GithubIcon />
        GitHub
      </a>
      <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
        <img width="18" height="18" src={linkedinIcon} alt="" />
        LinkedIn
      </a>
      <a href={links.telegram} target="_blank" rel="noopener noreferrer">
        <Send size={18} />
        Telegram
      </a>
    </div>
  )
}

export function Magnet({
  href,
  children,
  primary = false,
}: {
  href: string
  children: ReactNode
  primary?: boolean
}) {
  function move(e: MouseEvent<HTMLAnchorElement>) {
    if (!matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.translate =
      (e.clientX - b.x - b.width / 2) * 0.05 + 'px ' + (e.clientY - b.y - b.height / 2) * 0.12 + 'px'
  }
  return (
    <a
      className={'button ' + (primary ? 'primary' : '')}
      href={href}
      onMouseMove={move}
      onMouseLeave={(e) => {
        e.currentTarget.style.translate = ''
      }}
    >
      {children}
    </a>
  )
}

export function Dialog({
  children,
  title,
  close,
  gallery = false,
}: {
  children: ReactNode
  title: string
  close: () => void
  gallery?: boolean
}) {
  const { t } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  useLayoutEffect(() => {
    window.addEventListener('popstate', close)
    return () => window.removeEventListener('popstate', close)
  }, [close])
  return (
    <dialog
      className={gallery ? 'lightbox' : ''}
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-content">
        <div className="dialog-head">
          <h2>{title}</h2>
          <button className="icon-button" aria-label={t.close} onClick={close}>
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
