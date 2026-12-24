import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Send } from 'lucide-react'
import { useApp } from '../context/language'
import { links } from '../data/profile'

export function Contact() {
  const { t, ready } = useApp()
  const address = useRef<HTMLAnchorElement>(null)
  const [message, set] = useState<{ key: 'copied' | 'failed' } | null>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(links.email)
      set({ key: 'copied' })
    } catch {
      // Denied clipboard permission or insecure context: leave the address selected.
      const selection = window.getSelection()
      if (address.current && selection) {
        const range = document.createRange()
        range.selectNodeContents(address.current)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      set({ key: 'failed' })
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
          <a href={links.telegram} target="_blank" rel="noopener noreferrer" className="button primary">
            <Send size={18} />
            {t.write}
          </a>
          <div className="email">
            <a ref={address} href={'mailto:' + links.email}>
              {links.email}
            </a>
            <button disabled={!ready} title={t.copy} aria-label={t.copy} onClick={copy}>
              {message?.key === 'copied' ? <Check size={17} /> : <Copy size={17} />}
            </button>
            <small role="status">{message && t[message.key]}</small>
          </div>
        </div>
      </div>
    </section>
  )
}
