import { ArrowDownRight, Download, Mail } from 'lucide-react'
import { useApp } from '../context/language'
import { Magnet, Socials } from '../components/common/Shared'
import { Demo } from '../features/dailyplanner/Demo'

// Include the approved CV only when the exact asset is present, in both static HTML and React.
const [cvUrl] = Object.values(
  import.meta.glob<string>('../assets/cv/Xojiakbar-Nurdinjonov-CV.pdf', {
    query: '?url&no-inline',
    import: 'default',
    eager: true,
  }),
)

// Thin, offset curves build a light trail without a continuous canvas render.
function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <div className="mist" />
      <svg viewBox="0 0 1120 820" fill="none" preserveAspectRatio="none">
        <defs>
          <linearGradient id="spectrum" x1="0%" y1="90%" x2="98%" y2="20%">
            <stop stopColor="#4331bf" stopOpacity="0" />
            <stop offset=".28" stopColor="#7656ff" stopOpacity=".72" />
            <stop offset=".5" stopColor="#d8c9ff" />
            <stop offset=".8" stopColor="#b198ff" />
            <stop offset="1" stopColor="#6e80ff" stopOpacity=".46" />
          </linearGradient>
        </defs>
        {Array.from({ length: 25 }, (_, i) => (
          <path
            key={i}
            d={
              'M-10 ' +
              (752 - i * 6) +
              ' C 235 ' +
              (730 - i * 4) +
              ' 367 ' +
              (267 + i * 8) +
              ' 615 ' +
              (365 + i * 3) +
              ' S 942 ' +
              (531 - i * 13) +
              ' 1160 ' +
              (6 - i * 8)
            }
            stroke="url(#spectrum)"
            strokeWidth={i === 11 ? 1.6 : 0.85}
            opacity={i === 11 ? 0.82 : 0.12 + i * 0.006}
          />
        ))}
      </svg>
    </div>
  )
}

export function Hero() {
  const { t } = useApp()
  return (
    <section id="home" className="hero">
      <Aurora />
      <div className="wrap hero-layout">
        <div className="intro">
          <div className="place">
            <a href="#contact" className="availability">
              <i aria-hidden="true" />
              {t.availability}
            </a>
            <span>{t.city}</span>
          </div>
          <h1>
            <span>Xojiakbar</span>{' '}
            <span>
              Nurdinjonov<b>.</b>
            </span>
          </h1>
          <div className="role">
            <span>&gt;</span> {t.role}
            <i />
          </div>
          <p key={t.locale}>{t.intro}</p>
          <div className="actions">
            <Magnet href="#projects" primary>
              {t.seeWork}
              <ArrowDownRight size={19} />
            </Magnet>
            {cvUrl ? (
              <a className="button" href={cvUrl} download="Xojiakbar-Nurdinjonov-CV.pdf">
                <Download size={18} />
                {t.cv}
              </a>
            ) : (
              <Magnet href="#contact">
                <Mail size={18} />
                {t.contact}
              </Magnet>
            )}
          </div>
          <Socials />
        </div>
        <Demo />
      </div>
    </section>
  )
}
