import { useEffect, useId, useRef, useState } from 'react'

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

/**
 * Lo sfondo della barra di navigazione del desktop: la forma, il bordo e la trama di carbonio.
 * Riempie il suo contenitore e si ridisegna quando cambia misura, anche durante un'animazione:
 * così la barra può chiudersi in una pillola senza che gli angoli si stirino.
 */
export function YBar({ className = '' }: { className?: string }) {
  // Un id unico per la trama: due barre nella stessa pagina non si confonderebbero
  const carbon = useId()
  const svg = useRef<SVGSVGElement>(null)
  // Le misure vere del contenitore; prima della prima misura, quelle della barra intera
  const [size, setSize] = useState({ width: 800, height: 60 })

  useEffect(() => {
    const box = svg.current?.parentElement
    // Nei test non c'è ResizeObserver: la barra resta con le misure di partenza
    if (!box || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(([entry]) => {
      const [{ inlineSize, blockSize }] = entry.borderBoxSize
      setSize({ width: inlineSize, height: blockSize })
    })
    observer.observe(box, { box: 'border-box' })

    return () => observer.disconnect()
  }, [])

  const { width, height } = size
  const path = outline(width, height)

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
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
        d={path}
        fill="rgba(16,16,16,0.92)"
        stroke="rgba(255,255,255,0.13)"
      />
      <path d={path} fill={`url(#${carbon})`} />
      {/* Un filo di luce sul bordo superiore, come una superficie lucida */}
      <path
        d={`M${Math.round(height / 3)} 0.5 L${width - 5} 0.5`}
        stroke="rgba(255,255,255,0.09)"
      />
    </svg>
  )
}
