import { useState, useEffect } from 'react'
import { ArrowUp, Clock3 } from 'lucide-react'
import { links, portfolioRepo } from '../../data/profile'
import { useApp } from '../../context/language'

const yearFormat = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Tashkent', year: 'numeric' })
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
export function Footer() {
  const { t, ready } = useApp()
  const [now, setNow] = useState(() => new Date())
  // Hydrate the year printed by the static build, even if January 1 has passed.
  const [initialYear] = useState(() =>
    typeof document === 'undefined'
      ? null
      : document.querySelector('footer[data-year]')?.getAttribute('data-year'),
  )
  const year = !ready && initialYear ? initialYear : yearFormat.format(now)
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <footer className="wrap" data-year={year}>
      <span>© {year} Nurdinjonov</span>
      <span>
        <Clock3 size={15} />
        {t.city}
        {ready && ' · ' + clock.format(now)}
      </span>
      <a href={links.instagram} target="_blank" rel="noopener noreferrer">
        Instagram
      </a>
      <a href={portfolioRepo} target="_blank" rel="noopener noreferrer">
        {t.source}
      </a>
      <a href="#home">
        {t.top}
        <ArrowUp size={15} />
      </a>
    </footer>
  )
}
