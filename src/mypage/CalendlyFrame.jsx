import { calendlyEmbedUrl } from './calendly.js'

export default function CalendlyFrame({ title = 'Agenda tu demo personalizada' }) {
  return (
    <iframe
      className="mp-calendly-frame"
      src={calendlyEmbedUrl()}
      title={title}
    />
  )
}
