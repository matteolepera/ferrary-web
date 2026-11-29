import { useEffect, useId, useRef } from 'react'

/**
 * Il contorno della barra, sulle regole della Y, per una barra larga w e alta h:
 * un angolo tondo in alto a sinistra, quasi vivi gli altri, un taglio in basso a destra.
 * Angolo e taglio seguono l'altezza (20 e 24 a 60 px), non la larghezza: allargando la barra non si deformano.
 */
function outline(w: number, h: number) {
  const r = Math.round(h / 3)
  const cut = Math.round(h * 0.4)

  return `M0 ${r} A${r} ${r} 0 0 1 ${r} 0 L${w - 5} 0 Q${w} 0 ${w} 5 L${w} ${h - cut} L${w - cut} ${h} L5 ${h} Q0 ${h} 0 ${h - 5} Z`
}

/** Il filo di luce sul bordo superiore, dall'angolo tondo al bordo destro */
function lightLine(w: number, h: number) {
  return `M${Math.round(h / 3)} 0.5 L${w - 5} 0.5`
}

/**
 * Lo sfondo della barra di navigazione del desktop: la forma, il bordo e la trama di carbonio.
 * Riempie il suo contenitore e si ridisegna a ogni cambio di misura, anche durante un'animazione:
 * così la barra può chiudersi in una pillola senza che gli angoli si stirino.
 */
export function YBar({ className = '' }: { className?: string }) {
  // Un id unico per la trama: due barre nella stessa pagina non si confonderebbero
  const carbon = useId()
  const svg = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const element = svg.current
    const box = element?.parentElement
    // Nei test non c'è ResizeObserver: la barra resta disegnata a 800 × 60
    if (!element || !box || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(([entry]) => {
      // La misura della barra intera, padding compreso: contentRect lo escluderebbe
      const [{ inlineSize: w, blockSize: h }] = entry.borderBoxSize

      // Il disegno si aggiorna qui, nello stesso fotogramma della misura, senza passare da uno stato di React:
      // un nuovo render arriverebbe un fotogramma dopo, e durante l'animazione la forma resterebbe indietro
      element.setAttribute('viewBox', `0 0 ${w} ${h}`)
      element
        .querySelectorAll('[data-shape]')
        .forEach((path) => path.setAttribute('d', outline(w, h)))
      element.querySelector('[data-light]')?.setAttribute('d', lightLine(w, h))
    })
    observer.observe(box, { box: 'border-box' })

    return () => observer.disconnect()
  }, [])

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      viewBox="0 0 800 60"
      // Se per un fotogramma misura e disegno non coincidono, la forma si adatta invece di rimpicciolirsi al centro
      preserveAspectRatio="none"
      className={`absolute inset-0 size-full overflow-visible ${className}`}
    >
      <defs>
        <pattern
          id={carbon}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="3" height="6" fill="rgba(255,255,255,0.022)" />
        </pattern>
      </defs>
      <path
        data-shape
        d={outline(800, 60)}
        fill="rgba(16,16,16,0.92)"
        stroke="rgba(255,255,255,0.13)"
      />
      <path data-shape d={outline(800, 60)} fill={`url(#${carbon})`} />
      {/* Un filo di luce sul bordo superiore, come una superficie lucida */}
      <path data-light d={lightLine(800, 60)} stroke="rgba(255,255,255,0.09)" />
    </svg>
  )
}
