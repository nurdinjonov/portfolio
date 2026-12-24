import { useRef, type ReactNode, type PointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { GithubIcon } from '../../components/common/Shared'

export function ProjectCard({ children, gallery }: { children: ReactNode; gallery?: ReactNode }) {
  const point = useRef({ x: 0, y: 0, pending: false })
  function spotlight(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse') return
    const pos = point.current
    pos.x = e.clientX
    pos.y = e.clientY
    if (pos.pending || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    pos.pending = true
    const card = e.currentTarget
    requestAnimationFrame(() => {
      pos.pending = false
      if (!card.isConnected) return
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--x', pos.x - rect.left + 'px')
      card.style.setProperty('--y', pos.y - rect.top + 'px')
    })
  }
  return (
    <article className="showpiece" onPointerMove={spotlight}>
      <div className="case">{children}</div>
      {gallery}
    </article>
  )
}

export function TechTags({ tech }: { tech: readonly string[] }) {
  return (
    <div className="tags">
      {tech.map((name) => (
        <span key={name}>{name}</span>
      ))}
    </div>
  )
}

export function RepositoryLink({ href }: { href: string }) {
  return (
    <a
      className="button repo-link"
      aria-label="GitHub"
      title="GitHub"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <GithubIcon />
      <span>GitHub</span>
      <ArrowUpRight size={16} />
    </a>
  )
}
