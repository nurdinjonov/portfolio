import { timeline } from '../data/profile'
import { useApp } from '../context/language'

export function About() {
  const { t } = useApp()
  return (
    <section className="wrap section bio reveal" id="about">
      <div>
        <h2 className="section-title">
          <svg className="monogram" viewBox="0 0 69 52" width="65" height="49" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="initials" x1="0" y1="0" x2=".9" y2="1">
                <stop stopColor="#f1eaff" />
                <stop offset="1" stopColor="#9273ff" />
              </linearGradient>
            </defs>
            <path
              d="M5 10 26 42M6 42 27 10M34 42V10L56 42V10"
              stroke="url(#initials)"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <circle cx="65" cy="42" r="3.3" fill="#55dfb3" />
          </svg>
          {t.about}
        </h2>
        <p>{t.story}</p>
        <p>{t.focus}</p>
      </div>
      <ol aria-label={t.background}>
        {timeline.map(({ start, end }, i) => (
          <li key={start}>
            <span>
              {start} — {end ?? t.now}
            </span>
            <h3>{t.timeline[i]}</h3>
          </li>
        ))}
      </ol>
    </section>
  )
}
