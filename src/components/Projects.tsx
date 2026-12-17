import { lazy, useCallback, Suspense, useEffect, useState, useRef, type PointerEvent } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  Layers,
  Maximize2,
  MonitorSmartphone,
  QrCode,
  Workflow,
} from 'lucide-react'
import { useApp } from '../context/language'
import { planner } from '../data/projects'
import { site } from '../data/site'
import { Dialog, GithubIcon } from './Shared'
const Code = lazy(() => import('qrcode.react').then((module) => ({ default: module.QRCodeSVG })))
const count = planner.images.length
const layerTitles = ['.NET MAUI · XAML · MVVM', 'C# · NaturalInputParser', 'SQLite WAL · AlarmManager']
const layerIcons = [MonitorSmartphone, Workflow, Database]

function Gallery() {
  const { t } = useApp()
  const [active, setActive] = useState(0)
  const [enlarged, expand] = useState(false)
  const move = useCallback((delta: number) => setActive((prev) => (prev + delta + count) % count), [])
  const touch = useRef<number | null>(null)
  const swiped = useRef(false)
  useEffect(() => {
    if (!enlarged) return
    const keys = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }
    document.addEventListener('keydown', keys)
    return () => document.removeEventListener('keydown', keys)
  }, [enlarged, move])
  function swipeStart(e: PointerEvent) {
    swiped.current = false
    if (e.pointerType === 'touch') touch.current = e.clientX
  }
  function swipeEnd(e: PointerEvent) {
    if (touch.current === null) return
    const dx = e.clientX - touch.current
    touch.current = null
    if (Math.abs(dx) > 35) {
      swiped.current = true
      move(dx < 0 ? 1 : -1)
      e.preventDefault()
    }
  }
  const controls = (
    <div className="gallery-controls">
      <button className="icon-button" aria-label={t.prev} onClick={() => move(-1)}>
        <ChevronLeft size={19} />
      </button>
      <div>
        {planner.images.map((key, i) => (
          <button
            key={key}
            onClick={() => setActive(i)}
            aria-label={t.screenshots[i]}
            aria-pressed={active === i}
          />
        ))}
      </div>
      <button className="icon-button" aria-label={t.next} onClick={() => move(1)}>
        <ChevronRight size={19} />
      </button>
    </div>
  )
  return (
    <div className="gallery">
      <div
        className="deck reveal"
        onPointerDown={swipeStart}
        onPointerUp={swipeEnd}
        onPointerCancel={() => {
          touch.current = null
        }}
      >
        {planner.images.map((key, i) => (
          <button
            key={key}
            className={'shot pos-' + ((i - active + count) % count)}
            onClick={(e) => {
              if (swiped.current && e.detail !== 0) return
              if (active === i) expand(true)
              else setActive(i)
            }}
            aria-label={(i === active ? t.enlarge + ' · ' : '') + t.screenshots[i]}
          >
            <img
              src={'/dailyplanner/' + key + '.jpg'}
              alt={t.screenshots[i]}
              loading="lazy"
              width="1152"
              height="2560"
              draggable={false}
            />
            {active === i && (
              <span>
                <Maximize2 size={16} />
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="gallery-caption">
        <span aria-live="polite">{t.screenshots[active]}</span>
        {controls}
      </div>
      {enlarged && (
        <Dialog gallery title={t.screenshots[active]} close={() => expand(false)}>
          <img
            src={'/dailyplanner/' + planner.images[active] + '.jpg'}
            alt={t.screenshots[active]}
            onPointerDown={swipeStart}
            onPointerUp={swipeEnd}
            onPointerCancel={() => {
              touch.current = null
            }}
          />
          {controls}
        </Dialog>
      )}
    </div>
  )
}

export function Projects() {
  const { t, ready } = useApp()
  const android = ready && /Android/i.test(navigator.userAgent)
  const [modal, setModal] = useState<'qr' | 'layers' | null>(null)
  const url = new URL(
    planner.apk,
    !ready || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) ? site : location.origin,
  ).href
  function spotlight(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse') return
    const bounds = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', e.clientX - bounds.left + 'px')
    e.currentTarget.style.setProperty('--y', e.clientY - bounds.top + 'px')
  }
  return (
    <section id="projects" className="wrap section reveal">
      <h2 className="section-title">{t.selected}</h2>
      <article className="showpiece" onPointerMove={spotlight}>
        <div className="case">
          <div className="product">
            <img alt="" width="52" height="52" src="/dailyplanner/icon.svg" />
            <div>
              <h3>{planner.name}</h3>
              <small>
                Android <span>·</span> v{planner.version} <span>·</span>{' '}
                {(planner.bytes / 1048576).toFixed(2)} MiB
              </small>
            </div>
          </div>
          <p>{t.projectDesc}</p>
          <ul>
            {t.highlights.map((line) => (
              <li key={line}>
                <Check size={17} />
                {line}
              </li>
            ))}
          </ul>
          <div className="tags">
            {planner.tech.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          <div className={'project-actions' + (android ? ' android' : '')}>
            <a
              className="button primary"
              href={planner.apk}
              download={'DailyPlanner-v' + planner.version + '.apk'}
            >
              <Download size={18} />
              {android ? t.androidDownload : t.download}
            </a>
            {!android && (
              <button className="button qr" title={t.scan} aria-label={t.scan} onClick={() => setModal('qr')}>
                <QrCode size={21} />
              </button>
            )}
            <a
              className="button repo-link"
              aria-label="GitHub"
              title="GitHub"
              href={planner.repo}
              target="_blank"
              rel="noreferrer"
            >
              <GithubIcon />
              <span>GitHub</span>
              <ArrowUpRight size={16} />
            </a>
          </div>
          <button className="more" onClick={() => setModal('layers')}>
            <Layers size={17} />
            {t.architecture}
            <ChevronRight size={17} />
          </button>
        </div>
        <Gallery />
      </article>
      {modal === 'layers' && (
        <Dialog title={t.archTitle} close={() => setModal(null)}>
          <div className="layers">
            {layerTitles.map((name, i) => {
              const Icon = layerIcons[i]
              return (
                <div key={name}>
                  <Icon size={20} />
                  <div>
                    <b>{name}</b>
                    <p>{t.layers[i]}</p>
                  </div>
                  {i < 2 && <ArrowDown size={16} />}
                </div>
              )
            })}
          </div>
        </Dialog>
      )}
      {modal === 'qr' && (
        <Dialog title={t.scan} close={() => setModal(null)}>
          <div className="qr-box">
            <Suspense fallback={<span className="qr-loading">…</span>}>
              <Code value={url} marginSize={4} level="M" size={210} />
            </Suspense>
            <p>{t.qrText}</p>
            <a href={url}>{url}</a>
          </div>
        </Dialog>
      )}
    </section>
  )
}
