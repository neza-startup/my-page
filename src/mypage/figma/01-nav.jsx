import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight } from '@fortawesome/free-solid-svg-icons'
import { NAV_CONTACT_LINK, NAV_LINKS, NAV_MORE_LINKS, NAV_PRIMARY_LINKS } from '../navLinks.js'
import RightArrow from '../RightArrow.jsx'

const imgFaWhatsapp = '/mypage/01-nav/fa-whatsapp--171d38d5.svg';
const imgStarNeza = '/mypage/01-nav/icon-star-neza.svg';
const imgLinkOutline = '/mypage/01-nav/icon-link-outline.svg';
const imgWhatsappGreen = '/mypage/01-nav/fa-whatsapp-green.svg';
const imgFaChevronDown = '/mypage/01-nav/fa-chevron-down.svg';
const imgFaArrowRight = '/mypage/01-nav/fa-arrow-right.svg';

const BLUR_FADE = 'linear-gradient(180deg, #000 0%, #000 40%, rgba(0,0,0,0.45) 72%, transparent 100%)'
const BLUR_BG = 'linear-gradient(180deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.48) 55%, rgba(255,255,255,0) 100%)'

function applyBlurStyles(node) {
  if (!node) return
  node.style.setProperty('backdrop-filter', 'blur(12px)')
  node.style.setProperty('-webkit-backdrop-filter', 'blur(12px)')
  node.style.setProperty('mask-image', BLUR_FADE)
  node.style.setProperty('-webkit-mask-image', BLUR_FADE)
  node.style.setProperty('background', BLUR_BG)
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [morePinned, setMorePinned] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const rootRef = useRef(null)
  const moreRef = useRef(null)
  const moreCloseTimer = useRef(null)
  const morePinnedRef = useRef(false)

  function clearMoreCloseTimer() {
    if (!moreCloseTimer.current) return
    window.clearTimeout(moreCloseTimer.current)
    moreCloseTimer.current = null
  }

  function setPinned(value) {
    morePinnedRef.current = value
    setMorePinned(value)
  }

  function openMore() {
    clearMoreCloseTimer()
    setMoreOpen(true)
  }

  function closeMore() {
    clearMoreCloseTimer()
    setPinned(false)
    setMoreOpen(false)
  }

  function scheduleCloseMore() {
    if (morePinnedRef.current) return
    clearMoreCloseTimer()
    moreCloseTimer.current = window.setTimeout(() => {
      moreCloseTimer.current = null
      if (!morePinnedRef.current) setMoreOpen(false)
    }, 160)
  }

  function toggleMore() {
    clearMoreCloseTimer()
    if (!moreOpen) {
      setPinned(true)
      setMoreOpen(true)
      return
    }
    if (!morePinned) {
      setPinned(true)
      return
    }
    closeMore()
  }

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY || document.documentElement.scrollTop
      setScrolled((prev) => (prev ? y > 12 : y > 24))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined

    function close() {
      setOpen(false)
    }

    function onKey(event) {
      if (event.key === 'Escape') close()
    }

    function onPointer(event) {
      if (!rootRef.current?.contains(event.target)) close()
    }

    function onResize() {
      if (window.innerWidth >= 1080) close()
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  useEffect(() => {
    if (!moreOpen) return undefined

    function close() {
      if (moreCloseTimer.current) {
        window.clearTimeout(moreCloseTimer.current)
        moreCloseTimer.current = null
      }
      morePinnedRef.current = false
      setMorePinned(false)
      setMoreOpen(false)
    }

    function onKey(event) {
      if (event.key === 'Escape') close()
    }

    function onPointer(event) {
      if (!moreRef.current?.contains(event.target)) close()
    }

    function onResize() {
      if (window.innerWidth < 1080) close()
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('resize', onResize)
    }
  }, [moreOpen])

  useEffect(() => () => clearMoreCloseTimer(), [])

  function goTo(event, href) {
    event.preventDefault()
    setOpen(false)
    closeMore()
    const target = document.querySelector(href)
    if (!target) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', href)
  }

  function goTop(event) {
    event.preventDefault()
    setOpen(false)
    closeMore()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    history.replaceState(null, '', window.location.pathname + window.location.search)
  }

  const navClass = ['mp-nav', open ? 'is-open' : '', scrolled ? 'is-scrolled' : ''].filter(Boolean).join(' ')

  return (
    <>
      <div
        className={scrolled ? 'mp-nav-blur is-visible' : 'mp-nav-blur'}
        aria-hidden="true"
        ref={applyBlurStyles}
        style={{
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          maskImage: BLUR_FADE,
          WebkitMaskImage: BLUR_FADE,
          background: BLUR_BG,
        }}
      />
      <div ref={rootRef} className={navClass}>
        <div className="content-stretch flex items-start relative size-full" data-node-id="651:4387" data-name="Nav">
          <div className="bg-white border border-[#e4e4e7] border-solid content-stretch drop-shadow-[0px_18px_24px_#3b2a1a17] flex flex-[1_0_0] items-center justify-center min-w-px relative rounded-[999px]" data-node-id="651:4388" data-name="Nav pill">
            <div className="mp-nav-inner">
              <div className="mp-nav-lockup" data-name="Logo · myPage">
                <a className="mp-nav-neza" href="/" aria-label="Neza Startup">
                  <img alt="" src={imgStarNeza} width="18" height="18" />
                  <span>Neza</span>
                </a>
                <span className="mp-nav-divider" aria-hidden="true" />
                <a className="mp-nav-mypage" href="#inicio" aria-label="myPage, volver arriba" onClick={goTop}>
                  <img alt="" src={imgLinkOutline} width="16" height="16" />
                  <span>myPage</span>
                </a>
              </div>
              <div className="mp-nav-links [word-break:break-word] content-stretch flex font-medium gap-[6px] items-center leading-[normal] not-italic text-[#5e5750] text-[11.5px] whitespace-nowrap" data-node-id="651:4397" data-name="Nav links">
                {NAV_PRIMARY_LINKS.map(([href, label]) => (
                  <a key={href} href={href} className="relative shrink-0" onClick={(event) => goTo(event, href)}>
                    {label}
                  </a>
                ))}
                <a
                  className="mp-nav-contact relative shrink-0"
                  href={NAV_CONTACT_LINK[0]}
                  tabIndex={scrolled ? -1 : undefined}
                  aria-hidden={scrolled ? true : undefined}
                  onClick={(event) => goTo(event, NAV_CONTACT_LINK[0])}
                >
                  {NAV_CONTACT_LINK[1]}
                </a>
                <div
                  className="mp-nav-more"
                  ref={moreRef}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') openMore()
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') scheduleCloseMore()
                  }}
                >
                  <button
                    type="button"
                    className="mp-nav-more-btn"
                    aria-expanded={moreOpen}
                    aria-controls="mp-nav-more-menu"
                    aria-haspopup="true"
                    onClick={toggleMore}
                  >
                    Más
                    <img className="mp-nav-more-chevron" src={imgFaChevronDown} alt="" width="10" height="10" />
                  </button>
                  <div
                    id="mp-nav-more-menu"
                    className={moreOpen ? 'mp-nav-more-menu is-open' : 'mp-nav-more-menu'}
                    hidden={!moreOpen}
                  >
                    {NAV_MORE_LINKS.filter(([href]) => scrolled || href !== NAV_CONTACT_LINK[0]).map(([href, label]) => (
                      <a key={href} href={href} onClick={(event) => goTo(event, href)}>
                        <span>{label}</span>
                        <RightArrow />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mp-nav-actions">
                <a
                  href="#contacto"
                  className="mp-nav-demo"
                  data-node-id="1369:1468"
                  data-name="Button · Agendar demo"
                  onClick={(event) => goTo(event, '#contacto')}
                >
                  Agendar demo
                  <FontAwesomeIcon className="mp-nav-demo-arrow" icon={faArrowRight} />
                </a>
                <a href="https://wa.me/527774447232" target="_blank" rel="noreferrer" className="bg-[#111] content-stretch flex gap-[10px] items-center justify-center px-[18px] py-[11px] relative rounded-[999px] shrink-0" data-node-id="651:4403" data-name="Button · Quiero mi página">
                  <p className="[word-break:break-word] font-semibold leading-[normal] not-italic relative shrink-0 text-[15px] text-white whitespace-nowrap" data-node-id="651:4407">
                    Quiero mi página
                  </p>
                  <div className="overflow-clip relative shrink-0 size-[16px]" data-node-id="651:4404" data-name="Icon · FA whatsapp">
                    <div className="absolute h-[14.005px] left-[1.87px] top-px w-[12.255px]" data-node-id="703:283" data-name="FA · whatsapp">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFaWhatsapp} />
                    </div>
                  </div>
                </a>
              </div>
              <a
                className="mp-nav-wa"
                href="https://wa.me/527774447232"
                target="_blank"
                rel="noreferrer"
                aria-label="Quiero mi página por WhatsApp"
              >
                <img alt="" src={imgWhatsappGreen} width="13.7864" height="15.7559" />
              </a>
              <button
                type="button"
                className="mp-burger"
                aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={open}
                aria-controls="mp-nav-menu"
                onClick={() => setOpen((value) => !value)}
              >
                <span />
                <span />
                <span />
              </button>
            </div>
          </div>
          {open ? createPortal(
            <button type="button" className="mp-nav-backdrop" aria-label="Cerrar menú" onClick={() => setOpen(false)} />,
            document.body,
          ) : null}
          <div
            id="mp-nav-menu"
            className={open ? 'mp-nav-panel is-open' : 'mp-nav-panel'}
            hidden={!open}
          >
            {NAV_LINKS.map(([href, label]) => (
              <a key={href} href={href} onClick={(event) => goTo(event, href)}>
                <span>{label}</span>
                <RightArrow />
              </a>
            ))}
            <div className="mp-nav-panel-foot">
              <span>¿Tienes un negocio?</span>
              <a href="#contacto" onClick={(event) => goTo(event, '#contacto')}>
                Agendar demo
                <img alt="" src={imgFaArrowRight} width="14" height="14" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
