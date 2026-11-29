import { XIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { ModelFilters } from '@/api/models'
import { periodLabel, periodOf } from '@/components/archive/decades'

type ActiveFiltersProps = {
  filters: ModelFilters
  onChange: (changes: Partial<ModelFilters>) => void
}

/**
 * I filtri della scheda attivi, come etichette da togliere una alla volta.
 * Ricerca e famiglia non compaiono: si vedono già nella barra.
 */
export function ActiveFilters({ filters, onChange }: ActiveFiltersProps) {
  const { t } = useTranslation()

  const chips: { key: string; label: string; clear: Partial<ModelFilters> }[] =
    []

  if (filters.powertrain) {
    chips.push({
      key: 'powertrain',
      label: t(`archive.filters.powertrains.${filters.powertrain}`),
      clear: { powertrain: undefined },
    })
  }

  if (periodOf(filters).hasPeriod) {
    chips.push({
      key: 'period',
      label: periodLabel(t, filters),
      clear: { year_from: undefined, year_to: undefined },
    })
  }

  if (chips.length === 0) {
    return null
  }

  return (
    <ul
      aria-label={t('archive.activeFilters')}
      className="flex flex-wrap gap-2"
    >
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            aria-label={t('archive.removeFilter', { name: chip.label })}
            onClick={() => onChange(chip.clear)}
            className={[
              'inline-flex items-center gap-2 rounded-[2px] rounded-tl-[9px] px-3 py-1.5 text-xs text-neutral-200 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] transition-shadow',
              'hover:text-white hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3)]',
            ].join(' ')}
          >
            {chip.label}
            <XIcon size={14} aria-hidden="true" className="text-neutral-400" />
          </button>
        </li>
      ))}
    </ul>
  )
}
