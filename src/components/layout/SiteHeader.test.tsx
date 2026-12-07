import { fireEvent, screen, within } from '@testing-library/react'
import { renderRoute } from '@/test/utils'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/server'
import { modelsPage } from '@/test/fixtures'

/** La navigazione principale, quando la pagina è arrivata */
const mainNav = async () =>
  within(await screen.findByRole('navigation', { name: 'Principale' }))

test('segna la pagina attiva nella barra', async () => {
  renderRoute('/modelli')

  const nav = await mainNav()
  expect(nav.getByRole('link', { name: 'Archivio' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  expect(nav.getByRole('link', { name: 'Storia' })).not.toHaveAttribute(
    'aria-current',
  )
})

test('apre il menu dei cataloghi, e lo chiude con Esc', async () => {
  renderRoute('/modelli')

  const nav = await mainNav()
  const toggle = nav.getByRole('button', { name: 'Cataloghi' })
  fireEvent.click(toggle)

  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(nav.getByRole('link', { name: 'Motori' })).toHaveAttribute(
    'href',
    '/motori',
  )
  expect(nav.getByRole('link', { name: 'Piloti' })).toHaveAttribute(
    'href',
    '/piloti',
  )

  fireEvent.keyDown(document, { key: 'Escape' })

  expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

test('ha un solo logo che porta alla home', async () => {
  renderRoute('/storia')
  await mainNav()

  const header = within(screen.getByRole('banner'))
  expect(
    header.getAllByRole('link', { name: 'Ferrary, torna alla home' }),
  ).toHaveLength(1)
})

test("cerca nella barra, e Invio apre l'archivio con tutti i risultati", async () => {
  renderRoute('/storia')

  fireEvent.click((await mainNav()).getByRole('button', { name: 'Cerca' }))
  const field = screen.getByRole('combobox', { name: "Cerca nell'archivio" })
  expect(field).toHaveFocus()

  fireEvent.change(field, { target: { value: 'F40' } })
  expect(await screen.findByRole('option', { name: /F40/ })).toBeInTheDocument()

  fireEvent.keyDown(field, { key: 'Enter' })

  // L'archivio, con la ricerca già scritta nel suo campo
  expect(await screen.findByLabelText('Cerca per nome')).toHaveValue('F40')
})

test('se il nome non esiste, Invio cerca quello più vicino', async () => {
  server.use(
    http.get('http://localhost:8000/api/models', ({ request }) => {
      // Come il backend: "testarosa" non trova niente, "Testarossa" sì
      const search = new URL(request.url).searchParams.get('search')
      if (search === 'Testarossa') return HttpResponse.json(modelsPage)

      return HttpResponse.json({
        ...modelsPage,
        data: [],
        meta: { ...modelsPage.meta, total: 0, suggestion: 'Testarossa' },
      })
    }),
  )
  renderRoute('/storia')

  fireEvent.click((await mainNav()).getByRole('button', { name: 'Cerca' }))
  const field = screen.getByRole('combobox', { name: "Cerca nell'archivio" })
  fireEvent.change(field, { target: { value: 'testarosa' } })

  expect(
    await screen.findByRole('button', { name: /Forse cercavi «Testarossa»\?/ }),
  ).toBeInTheDocument()
  // Niente link a un archivio vuoto
  expect(
    screen.queryByRole('button', { name: /Tutti i risultati/ }),
  ).not.toBeInTheDocument()

  fireEvent.keyDown(field, { key: 'Enter' })

  expect(field).toHaveValue('Testarossa')
  expect(await screen.findByRole('option', { name: /F40/ })).toBeInTheDocument()
})

test('Esc chiude la ricerca e riporta le voci', async () => {
  renderRoute('/storia')

  fireEvent.click((await mainNav()).getByRole('button', { name: 'Cerca' }))
  fireEvent.keyDown(
    screen.getByRole('combobox', { name: "Cerca nell'archivio" }),
    { key: 'Escape' },
  )

  // Le voci tornano: la navigazione principale ha di nuovo il suo "Cerca"
  expect(
    (await mainNav()).getByRole('button', { name: 'Cerca' }),
  ).toBeInTheDocument()
  expect(
    screen.queryByRole('combobox', { name: "Cerca nell'archivio" }),
  ).not.toBeInTheDocument()
})

test('scorrendo si chiude in una pillola, e «Menu» la riapre', async () => {
  renderRoute('/storia')
  await mainNav()

  // Oltre gli 80 px la barra si chiude: restano il logo e «Menu»
  Object.defineProperty(window, 'scrollY', { value: 200, configurable: true })
  fireEvent.scroll(window)

  const header = within(screen.getByRole('banner'))
  expect(
    header.queryByRole('navigation', { name: 'Principale' }),
  ).not.toBeInTheDocument()
  expect(
    header.getByRole('link', { name: 'Ferrary, torna alla home' }),
  ).toBeInTheDocument()

  fireEvent.click(header.getByRole('button', { name: 'Menu' }))

  const nav = await mainNav()
  expect(nav.getByRole('link', { name: 'Archivio' })).toBeInTheDocument()

  // La pagina torna in cima per i test che seguono
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
})
