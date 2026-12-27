import { useCallback, useRef, useState } from 'react'
import CalendlyFrame from './CalendlyFrame.jsx'

export const CALENDLY_MIN_HEIGHT = 700

export default function CalendlyEmbed({
  title,
  minHeight = CALENDLY_MIN_HEIGHT,
}) {
  const frameRef = useRef(null)
  const [pageHeight, setPageHeight] = useState(minHeight)

  const onHeight = useCallback((next) => {
    setPageHeight(next)
  }, [])

  const height = Math.max(minHeight, pageHeight + 8)

  return (
    <div className="mp-calendly-embed" style={{ height }}>
      <CalendlyFrame
        ref={frameRef}
        title={title}
        onHeight={onHeight}
        style={{ height }}
      />
    </div>
  )
}
