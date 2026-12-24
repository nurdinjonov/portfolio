import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { useApp } from '../../context/language'
import { screens, screenshotBase } from '../../data/projects'
import { Screenshot } from '../dailyplanner/components/Screenshot'
import { Dialog, LoadingStatus } from '../../components/common/Shared'

const count = screens.length

// Key this component by the selected screenshot so cached requests cannot
// overwrite the next slide's loading or error state.
function FullScreenshot({ src, alt }: { src: string; alt: string }) {
  const { t } = useApp()
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  if (state === 'failed') {
    return (
      <div className="image-failed">
        <p role="alert">{t.imageFailed}</p>
        <button className="button" onClick={() => setState('loading')}>
          {t.retry}
        </button>
      </div>
    )
  }
  return (
    <>
      {state === 'loading' && <LoadingStatus />}
      <img
        src={src}
        alt={alt}
        width="1152"
        height="2560"
        onLoad={() => setState('ready')}
        onError={() => setState('failed')}
      />
    </>
  )
}

export function Gallery() {
  const { t, ready } = useApp()
  const [active, setActive] = useState(0)
  const current = screens[active] ?? screens[0]
  const [enlarged, expand] = useState(false)
  const move = useCallback((delta: number) => setActive((prev) => (prev + delta + count) % count), [])
  const touch = useRef<{ id: number; x: number; y: number } | null>(null)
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
    if (!e.isPrimary) {
      touch.current = null
      return
    }
    swiped.current = false
    if (e.pointerType === 'touch') {
      touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
  }
  function swipeEnd(e: PointerEvent) {
    const start = touch.current
    if (!start || start.id !== e.pointerId) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    touch.current = null
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      swiped.current = true
      move(dx < 0 ? 1 : -1)
      e.preventDefault()
    }
  }
  const controls = ready && (
    <div className="gallery-controls">
      <button className="icon-button" aria-label={t.prev} onClick={() => move(-1)}>
        <ChevronLeft size={19} />
      </button>
      <div>
        {screens.map(({ key, index: i }) => (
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
        {screens.map(({ key, index: i }) => {
          const src = screenshotBase(key) + '.jpg'
          const position = 'shot pos-' + ((i - active + count) % count)
          const image = <Screenshot index={i} alt={t.imageAlt[i]} sizes="(max-width: 600px) 34vw, 208px" />
          if (!ready) {
            return (
              <a key={key} className={position} href={src}>
                {image}
              </a>
            )
          }
          return (
            <button
              key={key}
              className={position}
              onClick={(e) => {
                if (swiped.current && e.detail !== 0) return
                if (active === i) {
                  e.currentTarget.focus({ preventScroll: true })
                  expand(true)
                } else setActive(i)
              }}
              aria-haspopup={i === active ? 'dialog' : undefined}
              aria-label={(i === active ? t.enlarge + ' · ' : '') + t.screenshots[i]}
            >
              {image}
              {active === i && (
                <span>
                  <Maximize2 size={16} />
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="gallery-caption">
        <span aria-live="polite">{t.screenshots[current.index]}</span>
        {controls}
      </div>
      {enlarged && (
        <Dialog gallery title={t.screenshots[current.index]} close={() => expand(false)}>
          <div
            className="lightbox-image"
            onPointerDown={swipeStart}
            onPointerUp={swipeEnd}
            onPointerCancel={() => {
              touch.current = null
            }}
          >
            <FullScreenshot
              key={current.key}
              src={screenshotBase(current.key) + '.jpg'}
              alt={t.imageAlt[current.index]}
            />
          </div>
          {controls}
        </Dialog>
      )}
    </div>
  )
}
