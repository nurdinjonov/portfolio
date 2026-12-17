import { useState, useEffect } from 'react'
import { ArrowUp, Clock3 } from 'lucide-react'
import { links, portfolioRepo } from '../data/projects'
import { useApp } from '../context/language'

const year = new Date().getFullYear()
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
export function Footer() {
  const { t, ready } = useApp()
  const [time, setTime] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(clock.format(new Date())), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <footer className="wrap">
      <span>© {year} Nurdinjonov</span>
      <span>
        <Clock3 size={15} />
        {t.city}
        {ready && ' · ' + time}
      </span>
      <a href={links.instagram} target="_blank" rel="noreferrer">
        Instagram
      </a>
      <a href={portfolioRepo} target="_blank" rel="noreferrer">
        {t.source}
      </a>
      <a href="#home">
        {t.top}
        <ArrowUp size={15} />
      </a>
    </footer>
  )
}
