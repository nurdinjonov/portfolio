import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { X, Send } from 'lucide-react'
import githubIcon from 'devicon/icons/github/github-original.svg'
import linkedinIcon from 'devicon/icons/linkedin/linkedin-plain.svg'
import { links } from '../data/projects'
import { useApp } from '../context/language'

export function Brand({ onClick }: { onClick: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <a className="brand" onClick={onClick} href="#home" aria-label="Xojiakbar Nurdinjonov">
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
      <a href={links.github} target="_blank" rel="noreferrer">
        <GithubIcon />
        GitHub
      </a>
      <a href={links.linkedin} target="_blank" rel="noreferrer">
        <img width="18" height="18" src={linkedinIcon} alt="" />
        LinkedIn
      </a>
      <a href={links.telegram} target="_blank" rel="noreferrer">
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
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className={gallery ? 'lightbox' : ''}
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-content">
        <div className="dialog-head">
          <h3>{title}</h3>
          <button className="icon-button" aria-label={t.close} onClick={close}>
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
