import { useEffect } from 'react'
import type { Language } from './data/translations'
import { AppProvider } from './context/AppContext'
import { MagneticDots } from './components/MagneticDots'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'

export default function App({ initialLanguage }: { initialLanguage: Language }) {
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
      <main id="main">
        <Hero />
        <Projects />
        <Skills />
        <About />
        <Contact />
      </main>
      <Footer />
    </AppProvider>
  )
}
