import { useEffect, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faCheck } from '@fortawesome/free-solid-svg-icons'
import { WHATSAPP_URL } from './contact.js'
import CalendlyFrame from './CalendlyFrame.jsx'

const CHECKS = [
  'Vemos cómo funcionaría para tu negocio',
  'Resolvemos todas tus dudas en el momento',
  'Agenda la reunión sin compromiso',
]

export default function DemoSection() {
  const rootRef = useRef(null)
  const [embedReady, setEmbedReady] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const node = rootRef.current
    if (!node || embedReady) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEmbedReady(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [embedReady])

  return (
    <div className="mp-demo" ref={rootRef}>
      <div className="mp-demo-copy">
        <h2>Conoce cómo quedaría para tu negocio</h2>
        <p className="mp-demo-lead">
          Platiquemos de tu negocio y te mostramos en vivo con ejemplos cómo se vería tu página personalizada.
        </p>
        <ul className="mp-demo-checks">
          {CHECKS.map((item) => (
            <li key={item}>
              <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <a className="mp-demo-wa" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
          ¿Prefieres mandarnos mensaje? WhatsApp
          <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
        </a>
      </div>
      <div className="mp-demo-card">
        {embedReady ? (
          <CalendlyFrame title="Selecciona día y hora para tu demo" />
        ) : (
          <div className="mp-demo-card-placeholder" aria-hidden="true" />
        )}
      </div>
    </div>
  )
}
