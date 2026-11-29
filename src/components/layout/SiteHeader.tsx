import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { Logo } from '@/components/Logo'
import { CatalogsMenu } from '@/components/layout/CatalogsMenu'
import { HeaderSearch } from '@/components/layout/HeaderSearch'
import { YBar } from '@/components/layout/YBar'
import { useScrolled } from '@/hooks/useScrolled'
import { yFocusMark } from '@/components/ui/yFocus'

/** Una voce della barra: si accende di bianco, il riflettore e il segno rosso le danno la luce */
const itemClass = (active: boolean) =>
  [
    'relative z-10 h-11 px-5 text-[0.6875rem] font-semibold tracking-[0.18em] uppercase transition-colors duration-300',
    `${yFocusMark} focus-visible:outline-none`,
    active ? 'text-white' : 'text-neutral-400 hover:text-white',
  ].join(' ')

/**
 * L'intestazione del sito pubblico.
 * Dal desktop: la barra con la forma della Y, il logo, le voci con il riflettore, la ricerca e la lingua.
 * Su mobile e tablet: solo il logo e la lingua, perché le voci stanno nel dock.
 */
export function SiteHeader() {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const scrolled = useScrolled()
  // Oltre gli 80 px la barra si chiude in una pillola con il logo e «Menu»
  const collapsed = useScrolled(80)

  // Il riflettore: posizione e larghezza della voce attiva, misurate sulla pagina
  const list = useRef<HTMLUListElement>(null)
  const [spot, setSpot] = useState<{ left: number; width: number } | null>(null)

  // La barra cambia forma: le voci, oppure il campo di ricerca
  const [searching, setSearching] = useState(false)
  const searchButton = useRef<HTMLButtonElement>(null)

  // La pillola si riapre: con il mouse sopra, con la tastiera dentro, o dopo un clic su «Menu»
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pinned, setPinned] = useState(false)
  const compact = collapsed && !hovered && !focused && !pinned && !searching

  // Il movimento della barra: la stessa curva per larghezza, altezza, logo e velo, morbida all'arrivo
  const motion =
    'duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none'

  // Aperta con «Menu», la barra si richiude appena si riprende a scorrere
  useEffect(() => {
    if (!pinned) return

    const close = () => setPinned(false)
    window.addEventListener('scroll', close, { passive: true, once: true })

    return () => window.removeEventListener('scroll', close)
  }, [pinned])

  /** «Menu»: apre la barra e porta il focus sulla prima voce */
  function openMenu() {
    setPinned(true)
    requestAnimationFrame(() => list.current?.querySelector('a')?.focus())
  }

  /** Il focus entra nella barra: la apre solo se arriva dalla tastiera, non da un clic */
  function handleFocus(event: FocusEvent<HTMLDivElement>) {
    try {
      setFocused(event.target.matches(':focus-visible'))
    } catch {
      // Un browser che non conosce :focus-visible: meglio aperta che irraggiungibile
      setFocused(true)
    }
  }

  /** Il focus esce dalla barra (non passa solo da una voce all'altra): la pillola può richiudersi */
  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false)
    }
  }

  // Chiusa la ricerca, il focus torna sul pulsante "Cerca": chi usa la tastiera non si perde
  const closeSearch = useCallback(() => {
    setSearching(false)
    requestAnimationFrame(() => searchButton.current?.focus())
  }, [])

  useLayoutEffect(() => {
    let cancelled = false

    function measure() {
      const container = list.current
      // Solo le voci della barra: i link dentro la tendina dei cataloghi non contano
      const active = container?.querySelector<HTMLElement>(
        ':scope > li > [aria-current="page"], [data-active]',
      )

      if (cancelled) return
      if (!container || !active) {
        setSpot(null)
        return
      }

      // Le posizioni sullo schermo, e la differenza tra la voce e l'elenco:
      // offsetLeft misurerebbe dal contenitore più vicino, che per "Cataloghi" è quello del suo menu
      const box = container.getBoundingClientRect()
      const item = active.getBoundingClientRect()
      setSpot({ left: item.left - box.left, width: item.width })
    }

    measure()
    // I caratteri del sito arrivano dopo la prima misura: con loro le voci cambiano larghezza, e si rimisura
    document.fonts?.ready.then(measure)

    return () => {
      cancelled = true
    }
  }, [pathname, i18n.language, searching])

  return (
    // Solo dal desktop: su telefono e tablet logo, ricerca e lingua stanno nel dock
    <header className="fixed inset-x-0 top-0 z-30 hidden lg:block">
      {/* Dal desktop, appena si scorre: un velo scuro dietro la barra */}
      <div
        aria-hidden="true"
        className={[
          `from-notte via-notte/70 pointer-events-none absolute inset-x-0 top-0 hidden bg-linear-to-b to-transparent transition-[opacity,height] lg:block ${motion}`,
          scrolled ? 'opacity-100' : 'opacity-0',
          // Con la pillola il velo si accorcia: copre solo quanto serve a leggerla
          compact ? 'h-24' : 'h-32',
        ].join(' ')}
      />

      {/*
        La barra della Y al centro, con il logo, le voci e la lingua dentro.
        Scorrendo si stringe verso il centro in una pillola: larghezza e altezza cambiano insieme,
        la forma della Y si ridisegna seguendole, e i contenuti si scambiano in dissolvenza
      */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={[
          'relative mx-auto mt-6 flex items-center drop-shadow-[0_14px_30px_rgba(0,0,0,0.55)]',
          `transition-[width,height,padding] ${motion}`,
          compact
            ? 'h-12 w-[14.75rem] pr-4 pl-5'
            : 'h-[3.75rem] w-[50rem] pr-5 pl-7',
        ].join(' ')}
      >
        <YBar />

        <Link to="/" aria-label={t('nav.home')} className="relative shrink-0">
          <Logo
            className={`h-7 w-auto origin-left transition-transform ${motion} ${compact ? 'scale-[0.786]' : 'scale-100'}`}
          />
        </Link>

        {/*
          La barra intera: resta sempre al suo posto, così niente si ricostruisce.
          Nella pillola sparisce in dissolvenza e viene tagliata dai bordi; inert la toglie a mouse e tastiera
        */}
        <div
          aria-hidden={compact}
          inert={compact}
          className={[
            'relative ml-6 flex h-full min-w-0 flex-1 items-center',
            'transition-[opacity,filter] motion-reduce:transition-none',
            compact
              ? 'overflow-hidden opacity-0 blur-[2px] duration-150'
              : 'blur-0 opacity-100 delay-150 duration-300',
          ].join(' ')}
        >
          <div className="flex min-w-max flex-1 items-center">
            {searching ? (
              // Dal desktop: le voci, oppure il campo di ricerca. Su mobile le voci stanno nel dock
              <HeaderSearch onClose={closeSearch} />
            ) : (
              <nav
                aria-label={t('nav.main')}
                className="relative flex items-center"
              >
                <ul ref={list} className="relative flex items-center">
                  {/* Il riflettore: un cono di luce dall'alto sulla voce attiva, che scivola da una voce all'altra */}
                  <li
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 h-[3.75rem] bg-[radial-gradient(ellipse_60%_75%_at_50%_0%,rgba(255,255,255,0.2),rgba(255,255,255,0.05)_55%,transparent_75%)] transition-[left,width,opacity] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                    style={{
                      left: spot?.left ?? 0,
                      width: spot?.width ?? 0,
                      opacity: spot ? 1 : 0,
                    }}
                  >
                    {/* Il segno rosso, obliquo come la gamba della Y */}
                    <span className="bg-rosso-acceso absolute bottom-2.5 left-1/2 h-[3px] w-[18px] -translate-x-1/2 -skew-x-[28deg] shadow-[0_0_10px_rgba(255,59,48,0.8)]" />
                  </li>
                  <li>
                    <NavLink
                      to="/modelli"
                      className={({ isActive }) => itemClass(isActive)}
                    >
                      {t('nav.archive')}
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/storia"
                      className={({ isActive }) => itemClass(isActive)}
                    >
                      {t('nav.story')}
                    </NavLink>
                  </li>
                  <li>
                    <CatalogsMenu itemClass={itemClass} />
                  </li>
                </ul>

                {/* Il separatore, inclinato come la Y */}
                <span
                  aria-hidden="true"
                  className="relative mx-2 h-6 w-px -skew-x-[20deg] bg-white/12"
                />

                <button
                  ref={searchButton}
                  type="button"
                  onClick={() => setSearching(true)}
                  className={`${itemClass(false)} flex items-center gap-2.5`}
                >
                  <MagnifyingGlassIcon size={14} aria-hidden="true" />
                  {t('nav.search')}
                </button>
              </nav>
            )}

            {/* Durante la ricerca la lingua lascia tutto lo spazio al campo */}
            {!searching && (
              <div className="relative ml-auto">
                <LanguageSwitcher />
              </div>
            )}
          </div>
        </div>

        {/* La pillola: il separatore e «Menu», che riapre la barra. Arriva quando la barra si è quasi stretta */}
        <div
          aria-hidden={!compact}
          inert={!compact}
          className={[
            'absolute inset-y-0 right-4 flex items-center',
            'transition-opacity motion-reduce:transition-none',
            compact
              ? 'opacity-100 delay-200 duration-300'
              : 'pointer-events-none opacity-0 duration-100',
          ].join(' ')}
        >
          <span
            aria-hidden="true"
            className="relative mr-4 h-5 w-px -skew-x-[20deg] bg-white/12"
          />
          <button
            type="button"
            onClick={openMenu}
            className={[
              'relative z-10 flex h-11 items-center gap-2.5 text-[0.6875rem] font-semibold tracking-[0.18em] text-white uppercase',
              `${yFocusMark} focus-visible:outline-none`,
            ].join(' ')}
          >
            {/* Due righe, e la seconda è il segno rosso obliquo della Y */}
            <span aria-hidden="true" className="relative block h-2 w-4">
              <span className="absolute top-0 left-0 h-0.5 w-4 bg-white" />
              <span className="bg-rosso-acceso absolute bottom-0 left-0 h-0.5 w-2.5 -skew-x-[28deg]" />
            </span>
            {t('nav.menu')}
          </button>
        </div>
      </div>
    </header>
  )
}
