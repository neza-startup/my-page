import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowDown } from '@fortawesome/free-solid-svg-icons'
import { goToSection } from './scrollToSection.js'

export default function ContactOptions({ className = '' }) {
  return (
    <p className={className ? `mp-contact-options ${className}` : 'mp-contact-options'}>
      <span>¿Prefieres otra forma de contactarnos?</span>
      <a className="mp-contact-options-link" href="#contactanos" onClick={(event) => goToSection(event, '#contactanos')}>
        <span>Ver todas las opciones</span>
        <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
      </a>
    </p>
  )
}
