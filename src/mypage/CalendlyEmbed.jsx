import { useCallback, useEffect, useRef, useState } from 'react'
import CalendlyFrame from './CalendlyFrame.jsx'

export const CALENDLY_MIN_HEIGHT = 700
export const CALENDLY_CARD_WIDTH = 680
export const CALENDLY_IFRAME_WIDTH = 1000
export const CALENDLY_CROP_X = (CALENDLY_IFRAME_WIDTH - CALENDLY_CARD_WIDTH) / 2
export const CALENDLY_CROP_Y = 66
export const CALENDLY_CROP_BOTTOM = 30
export const CALENDLY_CARD_HEIGHT = 602
export const CALENDLY_PAGE_HEIGHT = CALENDLY_CARD_HEIGHT + CALENDLY_CROP_Y + CALENDLY_CROP_BOTTOM
export const CALENDLY_MOBILE_MONTH_HEIGHT = 528
export const CALENDLY_MONTH_VIEW_MAX = 680
const MOBILE_QUERY = '(max-width: 1079px)'

function useMobileLayout(enabled) {
  const [mobile, setMobile] = useState(() => (
    enabled && typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  ))

  useEffect(() => {
    if (!enabled) return undefined
    const media = window.matchMedia(MOBILE_QUERY)
    const sync = () => setMobile(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [enabled])

  return mobile
}

export default function CalendlyEmbed({
  title,
  crop = false,
  minHeight = CALENDLY_MIN_HEIGHT,
  heightPad = 8,
  fitMobile = false,
}) {
  const frameRef = useRef(null)
  const [pageHeight, setPageHeight] = useState(() => {
    if (crop) return CALENDLY_PAGE_HEIGHT
    if (fitMobile) return CALENDLY_CARD_HEIGHT
    return minHeight
  })
  const [engaged, setEngaged] = useState(false)
  const mobile = useMobileLayout(fitMobile)

  const onHeight = useCallback((next) => {
    setPageHeight(next)
  }, [])

  useEffect(() => {
    if (!fitMobile) return undefined

    function syncEngaged() {
      const frame = frameRef.current
      setEngaged(Boolean(frame && document.activeElement === frame))
    }

    function onPointerDown(event) {
      const frame = frameRef.current
      if (frame && event.target === frame) setEngaged(true)
    }

    window.addEventListener('blur', syncEngaged)
    window.addEventListener('focus', syncEngaged)
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      window.removeEventListener('blur', syncEngaged)
      window.removeEventListener('focus', syncEngaged)
      document.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [fitMobile])

  if (crop) {
    const visibleHeight = Math.max(minHeight, pageHeight - CALENDLY_CROP_Y - CALENDLY_CROP_BOTTOM)
    return (
      <div className="mp-calendly-embed is-crop" style={{ height: visibleHeight }}>
        <CalendlyFrame
          ref={frameRef}
          title={title}
          onHeight={onHeight}
          style={{
            width: CALENDLY_IFRAME_WIDTH,
            height: Math.max(pageHeight, visibleHeight + CALENDLY_CROP_Y),
            top: -CALENDLY_CROP_Y,
            left: -CALENDLY_CROP_X,
          }}
        />
      </div>
    )
  }

  const monthView = pageHeight <= CALENDLY_MONTH_VIEW_MAX
  const cropMobileMonth = fitMobile && mobile && monthView && !engaged
  const fullHeight = Math.max(minHeight, pageHeight + heightPad)
  const height = cropMobileMonth ? CALENDLY_MOBILE_MONTH_HEIGHT : fullHeight
  const frameHeight = cropMobileMonth ? Math.max(pageHeight, CALENDLY_MIN_HEIGHT) : height

  return (
    <div
      className={cropMobileMonth ? 'mp-calendly-embed is-mobile-fit' : 'mp-calendly-embed'}
      style={{ height }}
    >
      <CalendlyFrame
        ref={frameRef}
        title={title}
        onHeight={onHeight}
        style={{ height: frameHeight }}
      />
    </div>
  )
}
