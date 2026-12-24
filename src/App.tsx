import { useEffect } from 'react'
import type { Language } from './locales/index'
import { AppProvider } from './context/AppContext'
import { MagneticDots } from './components/layout/MagneticDots'
import { Navbar } from './components/layout/Navbar'
import { Hero } from './sections/Hero'
import { projects } from './data/projects'
import { Projects } from './sections/Projects'
import { Skills } from './sections/Skills'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Footer } from './components/layout/Footer'

export default function App({ initialLanguage }: { initialLanguage: Language }) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const root = document.documentElement
    root.setAttribute('data-media-observer', '')
    const images = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('media-ready')
        images.unobserve(entry.target)
      }
    }, { rootMargin: '500px' })
    document.querySelectorAll('.deck, .tech-list').forEach((element) => images.observe(element))
    const hero = document.getElementById('home')!
    const pause = (visible: boolean) => hero.classList.toggle('motion-paused', !visible || document.hidden)
    let visible = true
    const change = () => pause(visible)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return
      visible = entry.isIntersecting
      change()
    })
    observer.observe(hero)
    document.addEventListener('visibilitychange', change)
    return () => {
      images.disconnect()
      root.removeAttribute('data-media-observer')
      observer.disconnect()
      document.removeEventListener('visibilitychange', change)
      hero.classList.remove('motion-paused')
    }
  }, [])
  useEffect(() => {
    // Handle direct links even when JavaScript mounts after the initial fragment navigation.
    const id = location.hash.slice(1)
    if (['home', 'projects', 'skills', 'about', 'contact', 'demo', 'main'].includes(id)) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('waiting')
            observer.unobserve(entry.target)
          }
        }),
      { rootMargin: '0px 0px 30px 0px' },
    )
    const elements = document.querySelectorAll('.reveal')
    elements.forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('waiting')
        observer.observe(el)
      }
    })
    return () => {
      observer.disconnect()
      elements.forEach((el) => el.classList.remove('waiting'))
    }
  }, [])
  return (
    <AppProvider initialLanguage={initialLanguage}>
      <MagneticDots />
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Projects projects={projects} />
        <Skills />
        <About />
        <Contact />
      </main>
      <Footer />
    </AppProvider>
  )
}
