import { useEffect, useRef, useState } from 'react'
import { useApp } from '../../context/language'
import { LoadingStatus, RenderBoundary } from '../../components/common/Shared'
import { projectPaths } from '../../seo/site'
import { Screenshot } from './components/Screenshot'
import './styles/demo.css'

type DemoModule = typeof import('./LiveDemo')

export function Demo() {
  const { t, lang } = useApp()
  const preview = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [demo, setDemo] = useState<DemoModule | 'failed' | null>(null)
  // Keep the prerendered picture mounted until the interactive demo is ready.
  // Replacing it with a new Suspense fallback can fetch the same AVIF twice.
  useEffect(() => {
    if (!near) return
    let active = true
    import('./LiveDemo').then(
      (module) => {
        if (active) setDemo(module)
      },
      () => {
        if (active) setDemo('failed')
      },
    )
    return () => {
      active = false
    }
  }, [near])
  useEffect(() => {
    const element = preview.current
    if (!element) return
    if (!('IntersectionObserver' in window) || element.getBoundingClientRect().top < innerHeight + 240) {
      setNear(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true)
          observer.disconnect()
        }
      },
      { rootMargin: '240px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const previewCard = (status?: 'loading' | 'failed') => (
    <div id="demo" ref={preview} className="showcase demo-preview">
      <div className="device-frame">
        <div className="phone">
          <Screenshot index={0} alt={t.imageAlt[0]} sizes="306px" className="display" />
        </div>
      </div>
      {status && (
        <div className="preview-status">
          {status === 'loading' ? <LoadingStatus /> : <a href={projectPaths[lang]}>{t.demoUnavailable}</a>}
        </div>
      )}
    </div>
  )
  if (demo === 'failed') return previewCard('failed')
  if (!demo) return previewCard(near ? 'loading' : undefined)
  const LiveDemo = demo.default
  return (
    <RenderBoundary fallback={previewCard('failed')}>
      <LiveDemo />
    </RenderBoundary>
  )
}
