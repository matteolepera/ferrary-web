import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { fetchDesigner, fetchDesigners } from '@/api/catalogs'
import { isNotFound } from '@/api/errors'

/** I designer con almeno una versione visibile, nella lingua del sito */
export function useDesigners() {
  const { i18n } = useTranslation()

  return useQuery({
    queryKey: ['designers', i18n.language],
    queryFn: fetchDesigners,
  })
}

/**
 * Un designer con le versioni visibili a cui ha lavorato.
 * Un 404 non viene ritentato: il designer non esiste o non ha versioni pubbliche.
 */
export function useDesigner(slug: string) {
  const { i18n } = useTranslation()

  return useQuery({
    queryKey: ['designer', i18n.language, slug],
    queryFn: () => fetchDesigner(slug),
    retry: (failureCount, error) => !isNotFound(error) && failureCount < 1,
  })
}
