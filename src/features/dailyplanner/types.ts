export interface Task {
  id: number
  title: string
  tag: string
  time: string
  date: string
  priority: 0 | 1 | 2
  done: boolean
  sample?: 0 | 1 | 2 | 3
}

export interface DayProps {
  tasks: readonly Task[]
  selected: Date
  today: Date
  changeDay: (day: Date) => void
}
