import { useCallback, useRef, useState } from 'react'
import CalendlyFrame from './CalendlyFrame.jsx'

export const CALENDLY_MIN_HEIGHT = 700
export const CALENDLY_CARD_WIDTH = 680
export const CALENDLY_IFRAME_WIDTH = 1000
export const CALENDLY_CROP_X = (CALENDLY_IFRAME_WIDTH - CALENDLY_CARD_WIDTH) / 2
export const CALENDLY_CROP_Y = 66

export default function CalendlyEmbed({
  title,
  minHeight = CALENDLY_MIN_HEIGHT,
  heightPad = 8,
  fill = false,
}) {
  const frameRef = useRef(null)
  const [pageHeight, setPageHeight] = useState(minHeight)

  const onHeight = useCallback((next) => {
    setPageHeight(next)
  }, [])

  if (fill) {
    return (
      <div className="mp-calendly-embed is-crop is-fill">
        <CalendlyFrame
          ref={frameRef}
          title={title}
          style={{
            width: CALENDLY_IFRAME_WIDTH,
            height: `calc(100% + ${CALENDLY_CROP_Y}px)`,
            top: -CALENDLY_CROP_Y,
            left: -CALENDLY_CROP_X,
          }}
        />
      </div>
    )
  }

  const height = Math.max(minHeight, pageHeight + heightPad)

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
