import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CornerDownLeft } from 'lucide-react'
import { useApp } from '../../context/language'
import { author, links } from '../../data/profile'
import { projects } from '../../data/projects'
import { skills } from '../../data/skills'
import { Dialog } from '../../components/common/Shared'

const help = 'whoami   skills   projects   contact   clear   exit'
type Entry = { command: string; reply: string }

export function Terminal({ close }: { close: () => void }) {
  const { t } = useApp()
  const [history, setHistory] = useState<Entry[]>([{ command: 'help', reply: help }])
  const field = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const frame = requestAnimationFrame(() => field.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [history])
  function submit(event: FormEvent) {
    event.preventDefault()
    const input = field.current!
    const command = input.value.trim().toLowerCase()
    input.value = ''
    input.focus()
    if (!command) return
    if (command === 'exit') return close()
    if (command === 'clear') return setHistory([])
    const answers = new Map([
      ['help', help],
      ['whoami', author + ' · ' + t.role + ' · ' + t.location + ' · ' + t.availability],
      [
        'skills',
        skills
          .map((group, index) => t.groups[index] + ' — ' + group.map((item) => item.name).join(', '))
          .join(' · '),
      ],
      [
        'projects',
        projects
          .map((project) => {
            const version = project.kind === 'dailyplanner' ? ' v' + project.version : ''
            return project.name + version + ' · ' + project.tech.join(' / ')
          })
          .join(' · '),
      ],
      ['contact', links.email + ' · ' + links.telegram],
    ])
    setHistory((prev) => [...prev.slice(-29), { command, reply: answers.get(command) ?? t.unknown }])
  }
  return (
    <Dialog title="~/nurdinjonov" close={close}>
      <div className="terminal">
        <div role="log" ref={log}>
          {history.map(({ command, reply }, i) => (
            <div key={i}>
              <b>&gt; {command}</b>
              <div>{reply}</div>
            </div>
          ))}
        </div>
        <form onSubmit={submit}>
          <b>&gt;</b>
          <input
            ref={field}
            aria-label={t.terminalPrompt}
            placeholder={t.terminalPrompt}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={60}
          />
          <button aria-label="Enter">
            <CornerDownLeft size={18} />
          </button>
        </form>
      </div>
    </Dialog>
  )
}
