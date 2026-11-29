import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { fetchDriver, fetchDrivers } from '@/api/catalogs'
import { isNotFound } from '@/api/errors'

/** I piloti con almeno una versione visibile, nella lingua del sito */
export function useDrivers() {
  const { i18n } = useTranslation()

  return useQuery({
    queryKey: ['drivers', i18n.language],
    queryFn: fetchDrivers,
  })
}

/**
 * Un pilota con le versioni visibili che ha guidato.
 * Un 404 non viene ritentato: il pilota non esiste o non ha versioni pubbliche.
 */
export function useDriver(slug: string) {
  const { i18n } = useTranslation()

  return useQuery({
    queryKey: ['driver', i18n.language, slug],
    queryFn: () => fetchDriver(slug),
    retry: (failureCount, error) => !isNotFound(error) && failureCount < 1,
  })
}
