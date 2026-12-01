import { useState, type FormEvent, type PointerEvent } from 'react'
import { AdminButton } from '@/components/admin/ui/AdminButton'
import { AdminModal } from '@/components/admin/ui/AdminModal'
import { FormAlert } from '@/components/admin/ui/FormAlert'
import { useImageActions } from '@/hooks/useVersionImages'
import { focusStyle } from '@/lib/imageFocus'
import type { AdminImage } from '@/types/admin'
import type { ImageFocus } from '@/types/catalog'

type PhotoFocusModalProps = {
  versionId: number
  image: AdminImage
  onClose: () => void
}

/** Senza punto focale la foto si ritaglia dal centro */
const CENTER: ImageFocus = { x: 50, y: 50 }

/** I ritagli più stretti del sito, con le loro proporzioni vere: lì si vede se il punto regge */
const previews = [
  { label: 'Famiglia nella home', aspect: 'aspect-[33/46]' },
  { label: 'Scheda nell’archivio', aspect: 'aspect-[4/5]' },
  { label: 'Apertura su telefono', aspect: 'aspect-[9/16]' },
]

const clamp = (value: number) => Math.min(100, Math.max(0, Math.round(value)))

/**
 * La finestra del punto focale: la parte della foto che resta visibile quando una card la ritaglia.
 * Si sceglie cliccando o trascinando sulla foto, o con i due cursori, anche da tastiera;
 * accanto, le anteprime dei ritagli si aggiornano mentre lo si sposta.
 */
export function PhotoFocusModal({
  versionId,
  image,
  onClose,
}: PhotoFocusModalProps) {
  const { update } = useImageActions(versionId)
  const [focus, setFocus] = useState<ImageFocus | null>(image.focus)
  const point = focus ?? CENTER
  const dirty = focus?.x !== image.focus?.x || focus?.y !== image.focus?.y

  /** Il punto sotto il puntatore, in percentuale della foto */
  function moveTo(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()

    setFocus({
      x: clamp(((event.clientX - box.left) / box.width) * 100),
      y: clamp(((event.clientY - box.top) / box.height) * 100),
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update.mutate({ id: image.id, focus }, { onSuccess: onClose })
  }

  return (
    <AdminModal
      open
      onClose={onClose}
      title="Inquadratura della foto"
      description="Scegli la parte da tenere sempre visibile, come il muso dell’auto: le card del sito ritagliano la foto attorno a quel punto."
      size="lg"
      dirty={dirty}
      onSubmit={handleSubmit}
      submitLabel="Salva l’inquadratura"
      pending={update.isPending}
    >
      {update.isError && (
        <FormAlert className="mb-5">
          Impossibile salvare l’inquadratura in questo momento. Riprova.
        </FormAlert>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* Il riquadro ha le misure della foto: le percentuali del clic sono quelle della foto */}
          <div
            className="relative mx-auto w-fit cursor-crosshair touch-none overflow-hidden rounded-xl select-none"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              moveTo(event)
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                moveTo(event)
              }
            }}
          >
            <img
              src={image.url}
              alt={image.alt_text.it ?? ''}
              draggable={false}
              className="block max-h-[22rem] w-auto max-w-full"
            />
            {/* Il mirino: un cerchio con un'ombra che lo stacca da qualsiasi sfondo */}
            <span
              aria-hidden="true"
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
              className="pointer-events-none absolute size-7 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_2px_10px_rgba(0,0,0,0.6)] after:absolute after:top-1/2 after:left-1/2 after:size-1.5 after:-translate-1/2 after:rounded-full after:bg-white after:content-['']"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FocusSlider
              label="Orizzontale"
              value={point.x}
              onChange={(x) => setFocus({ ...point, x })}
            />
            <FocusSlider
              label="Verticale"
              value={point.y}
              onChange={(y) => setFocus({ ...point, y })}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.8125rem] text-neutral-400">
              {focus
                ? `Punto a ${focus.x}% da sinistra e ${focus.y}% dall’alto.`
                : 'Nessun punto scelto: la foto si ritaglia dal centro.'}
            </p>
            <AdminButton
              type="button"
              variant="outline"
              disabled={focus === null}
              onClick={() => setFocus(null)}
              className="h-8 shrink-0 px-3 text-xs"
            >
              Torna al centro
            </AdminButton>
          </div>
        </div>

        {/* Le anteprime: la stessa regola di ritaglio del sito, con le proporzioni delle sue card */}
        <div className="grid shrink-0 grid-cols-3 gap-3 lg:w-64">
          {previews.map((preview) => (
            <figure key={preview.label} className="flex flex-col gap-1.5">
              <img
                src={image.url}
                alt=""
                style={focusStyle(focus)}
                className={`${preview.aspect} border-linea w-full rounded-lg border object-cover`}
              />
              <figcaption className="text-[0.6875rem] leading-tight text-neutral-400">
                {preview.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </AdminModal>
  )
}

type FocusSliderProps = {
  label: string
  value: number
  onChange: (value: number) => void
}

/** Un cursore da 0 a 100: con le frecce si sposta di uno, con Pagina su e giù di dieci */
function FocusSlider({ label, value, onChange }: FocusSliderProps) {
  return (
    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-neutral-300">
      <span className="flex justify-between">
        {label}
        <span className="font-normal text-neutral-500 tabular-nums">
          {value}%
        </span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="accent-rosso-acceso"
      />
    </label>
  )
}
