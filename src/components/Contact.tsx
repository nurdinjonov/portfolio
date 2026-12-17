import { useEffect, useState } from 'react'
import { Check, Copy, Send } from 'lucide-react'
import { useApp } from '../context/language'
import { links } from '../data/projects'

export function Contact() {
  const { t } = useApp()
  const [message, set] = useState<'copied' | 'failed' | null>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(links.email)
      set('copied')
    } catch {
      set('failed')
    }
  }
  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => set(null), 2500)
    return () => clearTimeout(id)
  }, [message])
  return (
    <section className="wrap section reveal" id="contact">
      <div className="invitation">
        <h2>{t.invitation}</h2>
        <p>{t.note}</p>
        <div className="actions">
          <a href={links.telegram} target="_blank" rel="noreferrer" className="button primary">
            <Send size={18} />
            {t.write}
          </a>
          <div className="email">
            <a href={'mailto:' + links.email}>{links.email}</a>
            <button title={t.copy} aria-label={t.copy} onClick={copy}>
              {message === 'copied' ? <Check size={17} /> : <Copy size={17} />}
            </button>
            <small role="status">{message && t[message]}</small>
          </div>
        </div>
      </div>
    </section>
  )
}
