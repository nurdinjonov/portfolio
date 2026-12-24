import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useApp } from '../../../context/language'
import { dateKey, dayLabel, localDate, parseTask, shift } from '../utils/planner'
import type { Task } from '../types'

const exampleDurationMs = 2400

export function useQuickAdd({
  selected,
  today,
  add,
  input,
  tasks,
}: {
  tasks: Task[]
  selected: Date
  today: Date
  add: (task: Task) => void
  input: React.RefObject<HTMLTextAreaElement | null>
}) {
  const { t } = useApp()
  const nextId = useRef(-1)
  const [draft, setText] = useState<string | null>(null)
  const text = draft ?? t.example
  const [error, setError] = useState(false)
  const [receipt, setAdded] = useState<Task | null>(null)
  const added = receipt && tasks.some((item) => item.id === receipt.id) ? receipt : null
  const [typing, setTyping] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (!typing) return
    const id = setTimeout(() => setTyping(false), exampleDurationMs)
    return () => clearTimeout(id)
  }, [typing])
  function submit(e: FormEvent) {
    e.preventDefault()
    const parsed = parseTask(text, today, selected)
    if (!parsed) {
      setError(true)
      input.current?.focus()
      return
    }
    const task = { ...parsed, id: nextId.current-- }
    setError(false)
    setText('')
    input.current?.blur()
    setAdded(task)
    add(task)
  }
  function edit() {
    setAdded(null)
    setTyping(false)
    input.current?.focus()
  }
  const date =
    added?.date === dateKey(today)
      ? t.today
      : added?.date === dateKey(shift(today, 1))
        ? t.tomorrow
        : added
          ? dayLabel(localDate(added.date), t.locale)
          : ''
  function focus(field: HTMLTextAreaElement) {
    setAdded(null)
    setTyping(false)
    if (field.value === t.example) field.select()
  }
  function change(value: string) {
    setError(false)
    setText(value)
  }
  return { text, input, added, error, typing, date, submit, edit, focus, change }
}
