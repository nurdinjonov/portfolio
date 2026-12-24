import '../monitoring'
import { dateKey, dayLabel, localDate, parseTask, shift } from '../features/dailyplanner/utils/planner'

const panel = document.querySelector<HTMLElement>('.parser-panel')
if (panel) {
  const input = panel.querySelector('textarea')!
  const reset = panel.querySelector('button')!
  const fields = panel.querySelectorAll('dd')
  const output = panel.querySelector('dl')!
  const error = panel.querySelector<HTMLElement>('[role="alert"]')!
  const priorities = JSON.parse(panel.dataset.priority!) as string[]

  function update() {
    const now = new Date()
    const result = parseTask(input.value, now)
    error.hidden = !!result
    output.hidden = !result
    input.setAttribute('aria-invalid', String(!result))
    if (!result) return
    const date =
      result.date === dateKey(now)
        ? input.dataset.today
        : result.date === dateKey(shift(now, 1))
          ? input.dataset.tomorrow
          : dayLabel(
              localDate(result.date),
              document.documentElement.lang === 'uz' ? 'uz-UZ' : document.documentElement.lang,
            )
    const values = [
      result.title,
      date + ' · ' + result.time,
      result.tag ? '#' + result.tag : '—',
      priorities[result.priority],
    ]
    fields.forEach((field, i) => {
      field.textContent = values[i] ?? ''
    })
  }

  input.addEventListener('input', update)
  reset.addEventListener('click', () => {
    input.value = input.defaultValue
    update()
    input.focus()
    input.select()
  })
  update()
  reset.hidden = false
  input.readOnly = false
}
