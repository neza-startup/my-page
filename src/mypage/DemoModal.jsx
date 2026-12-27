import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faClock, faVideo, faWandMagicSparkles, faXmark } from '@fortawesome/free-solid-svg-icons'
import { NEZA_STAR_SRC } from './calendly.js'
import CalendlyFrame from './CalendlyFrame.jsx'

const DETAILS = [
  [faClock, '45 min'],
  [faVideo, 'Videollamada'],
  [faWandMagicSparkles, 'Agenda la reunión sin compromiso'],
]

function lockBodyScroll() {
  const scrollY = window.scrollY || document.documentElement.scrollTop
  const { body, documentElement } = document
  const previous = {
    overflow: body.style.overflow,
    position: body.style.position,
    top: body.style.top,
    width: body.style.width,
    htmlOverflow: documentElement.style.overflow,
  }
  body.style.overflow = 'hidden'
  body.style.position = 'fixed'
  body.style.top = `-${scrollY}px`
  body.style.width = '100%'
  documentElement.style.overflow = 'hidden'
  return () => {
    body.style.overflow = previous.overflow
    body.style.position = previous.position
    body.style.top = previous.top
    body.style.width = previous.width
    documentElement.style.overflow = previous.htmlOverflow
    window.scrollTo(0, scrollY)
  }
}

export default function DemoModal({ open, onClose }) {
  const titleId = useId()
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const lastFocusRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    lastFocusRef.current = document.activeElement
    document.body.classList.add('mp-demo-modal-open')
    const unlock = lockBodyScroll()
    const frame = window.requestAnimationFrame(() => {
      closeRef.current?.focus()
    })

    function onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = [...dialogRef.current.querySelectorAll(
        'button, [href], iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )].filter((el) => !el.hasAttribute('disabled'))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      unlock()
      document.body.classList.remove('mp-demo-modal-open')
      if (lastFocusRef.current && typeof lastFocusRef.current.focus === 'function') {
        lastFocusRef.current.focus()
      }
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="mp-demo-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        className="mp-demo-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="mp-demo-dialog-bar">
          <button
            ref={closeRef}
            type="button"
            className="mp-demo-close"
            aria-label="Cerrar"
            onClick={onClose}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <div className="mp-demo-dialog-body">
          <aside className="mp-demo-dialog-side">
            <div className="mp-demo-brand">
              <img alt="" src={NEZA_STAR_SRC} width="18" height="18" />
              <span>Neza Startup</span>
            </div>
            <h2 id={titleId}>Agenda tu demo personalizada</h2>
            <p className="mp-demo-dialog-lead">
              Platiquemos de tu negocio y te mostramos en vivo cómo se vería tu página personalizada.
            </p>
            <ul className="mp-demo-dialog-meta">
              {DETAILS.map(([icon, label]) => (
                <li key={label}>
                  <FontAwesomeIcon icon={icon} aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
            <p className="mp-demo-dialog-foot">Cuernavaca y CDMX · Horario Ciudad de México</p>
          </aside>
          <div className="mp-demo-dialog-cal">
            <CalendlyFrame />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
