import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useApp } from '../context/language'
import { skills } from '../data/skills'

export function Skills() {
  const { t, lang } = useApp()
  const [active, select] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const touch = useRef(false)
  useEffect(() => {
    if (!active) return
    if (touch.current) root.current?.querySelector('.tech-cell.open')?.scrollIntoView({ block: 'nearest' })
    function outside(event: Event) {
      const target = event.target as Element
      if (!root.current?.contains(target) || !target.closest('.tech-cell')) select('')
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        const cell = root.current?.querySelector('.tech-cell.open')
        if (cell?.contains(document.activeElement)) cell.querySelector('button')?.focus()
        select('')
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [active])
  return (
    <section id="skills" className="wrap section reveal">
      <h2 className="section-title">{t.stack}</h2>
      <div className="tech-list" ref={root}>
        {skills.map((group, i) => (
          <div key={t.groups[i]}>
            <h3>{t.groups[i]}</h3>
            <div>
              {group.map((item, j) => {
                const open = active === item.name
                const id = 'usage-' + i + '-' + j
                return (
                  <div
                    key={item.name}
                    className={'tech-cell' + (open ? ' open' : '')}
                    style={{ '--brand': item.color } as CSSProperties}
                    onPointerEnter={(e) => {
                      touch.current = e.pointerType === 'touch'
                      if (e.pointerType === 'mouse') select(item.name)
                    }}
                    onPointerLeave={(e) => {
                      if (
                        e.pointerType === 'mouse' &&
                        open &&
                        !e.currentTarget.matches(':has(:focus-visible)')
                      )
                        select('')
                    }}
                  >
                    <button
                      className="tech"
                      aria-expanded={open}
                      aria-controls={id}
                      onClick={() => select(open && touch.current ? '' : item.name)}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(':focus-visible')) select(item.name)
                      }}
                    >
                      <img
                        className={item.name === 'Linux' ? 'linux' : item.name.includes('.NET') ? 'net' : ''}
                        loading="lazy"
                        src={item.logo}
                        width="25"
                        height="25"
                        alt=""
                      />
                      {item.name}
                    </button>
                    <div className="tech-use" hidden={!open} id={id}>
                      {item.target ? (
                        <a href={'#' + item.target} onClick={() => select('')}>
                          {item.usage[lang]} <ArrowUpRight size={16} />
                        </a>
                      ) : (
                        <span>{item.usage[lang]}</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
