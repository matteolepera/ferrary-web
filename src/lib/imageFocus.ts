import type { CSSProperties } from 'react'
import type { ImageFocus } from '@/types/catalog'

/**
 * Il ritaglio di una foto attorno al suo punto focale, da passare come style a un'img con object-cover.
 * object-position allinea quel punto della foto allo stesso punto del riquadro, quindi resta
 * sempre nell'inquadratura, qualunque sia la forma del riquadro.
 * Senza punto focale non restituisce niente: vale la posizione scelta dal componente.
 */
export function focusStyle(
  focus: ImageFocus | null | undefined,
): CSSProperties | undefined {
  return focus ? { objectPosition: `${focus.x}% ${focus.y}%` } : undefined
}
