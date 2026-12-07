import { http, HttpResponse } from 'msw'
import { server } from '@/test/server'
import { renderRoute } from '@/test/utils'
import { screen, fireEvent, waitFor, within } from '@testing-library/react'
import { modelsPage } from '@/test/fixtures'

test("mostra i modelli ricevuti dall'API", async () => {
  renderRoute('/modelli')

  expect(
    await screen.findByRole('heading', { name: 'F40' }),
  ).toBeInTheDocument()
})

test("mostra un messaggio se l'API non risponde", async () => {
  server.use(
    http.get(
      'http://localhost:8000/api/models',
      () => new HttpResponse(null, { status: 500 }),
    ),
  )

  renderRoute('/modelli')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    "Impossibile caricare l'archivio",
  )
})

test('ricarica i contenuti quando cambia la lingua', async () => {
  // Come il backend: lo stesso modello, con il nome nella lingua richiesta
  server.use(
    http.get('http://localhost:8000/api/models', ({ request }) => {
      const name =
        request.headers.get('Accept-Language') === 'en'
          ? 'English name'
          : 'Nome italiano'

      return HttpResponse.json({
        ...modelsPage,
        data: [{ ...modelsPage.data[0], name }],
      })
    }),
  )

  renderRoute('/modelli')
  expect(
    await screen.findByRole('heading', { name: 'Nome italiano' }),
  ).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'English' }))

  expect(
    await screen.findByRole('heading', { name: 'English name' }),
  ).toBeInTheDocument()
})

test('chiede i contenuti nella lingua del sito', async () => {
  // Le lingue con cui l'archivio chiede i modelli, una per richiesta
  const languages: (string | null)[] = []

  server.use(
    http.get('http://localhost:8000/api/models', ({ request }) => {
      languages.push(request.headers.get('Accept-Language'))

      return HttpResponse.json(modelsPage)
    }),
  )

  renderRoute('/modelli')
  await screen.findByRole('heading', { name: 'F40' })
  expect(languages.at(-1)).toBe('it')

  // Cambiando lingua, la richiesta successiva arriva in inglese
  fireEvent.click(screen.getByRole('button', { name: 'English' }))
  await waitFor(() => expect(languages.at(-1)).toBe('en'))
})

test("scorre le pagine dell'archivio", async () => {
  server.use(
    http.get('http://localhost:8000/api/models', ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get('page') ?? 1)

      return HttpResponse.json({
        ...modelsPage,
        meta: {
          ...modelsPage.meta,
          current_page: page,
          last_page: 3,
          total: 50,
        },
      })
    }),
  )

  renderRoute('/modelli')

  expect(await screen.findByText('Pagina 1 di 3')).toBeInTheDocument()
  expect(
    screen.getByText('50', { selector: 'span' }).parentElement,
  ).toHaveTextContent('50 modelli')
  expect(screen.getByRole('button', { name: 'Precedente' })).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Successiva' }))

  expect(await screen.findByText('Pagina 2 di 3')).toBeInTheDocument()
})

test('se il nome non esiste propone quello più vicino', async () => {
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

  renderRoute('/modelli?search=testarosa')

  fireEvent.click(
    await screen.findByRole('button', { name: 'Forse cercavi «Testarossa»?' }),
  )

  expect(
    await screen.findByRole('heading', { name: 'F40' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('searchbox')).toHaveValue('Testarossa')
})

test('senza risultati propone di azzerare i filtri', async () => {
  server.use(
    http.get('http://localhost:8000/api/models', () =>
      HttpResponse.json({
        ...modelsPage,
        data: [],
        meta: { ...modelsPage.meta, total: 0, from: null, to: null },
      }),
    ),
  )

  renderRoute('/modelli?category=concept')

  expect(
    await screen.findByText('Nessuna Ferrari corrisponde a questi filtri.'),
  ).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Azzera i filtri' }))

  // Senza filtri attivi, il pulsante non ha più ragione di esserci
  await waitFor(() =>
    expect(
      screen.queryByRole('button', { name: 'Azzera i filtri' }),
    ).not.toBeInTheDocument(),
  )
})

test('cerca per nome quando si smette di scrivere', async () => {
  const received = { params: new URLSearchParams() }

  server.use(
    http.get('http://localhost:8000/api/models', ({ request }) => {
      received.params = new URL(request.url).searchParams

      return HttpResponse.json(modelsPage)
    }),
  )

  renderRoute('/modelli')
  await screen.findByRole('heading', { name: 'F40' })

  fireEvent.change(screen.getByRole('searchbox', { name: 'Cerca per nome' }), {
    target: { value: ' F40 ' },
  })

  // La ricerca parte dopo l'attesa, senza gli spazi
  await waitFor(() => expect(received.params.get('search')).toBe('F40'))
})

test('filtra per famiglia con il menu', async () => {
  const received = captureParams()
  renderRoute('/modelli')
  await screen.findByRole('heading', { name: 'F40' })

  const family = screen.getByRole('combobox', { name: 'Famiglia' })
  expect(family).toHaveValue('')

  fireEvent.change(family, { target: { value: 'hypercar' } })

  await waitFor(() => expect(received.params.get('category')).toBe('hypercar'))
  expect(family).toHaveValue('hypercar')
})

/** Risposta simulata che ricorda i parametri ricevuti */
function captureParams() {
  const received = { params: new URLSearchParams() }

  server.use(
    http.get('http://localhost:8000/api/models', ({ request }) => {
      received.params = new URL(request.url).searchParams

      return HttpResponse.json(modelsPage)
    }),
  )

  return received
}

/** Apre il pannello dei filtri e restituisce il suo contenuto */
function openFilters() {
  fireEvent.click(screen.getByRole('button', { name: /^Filtri/ }))

  return within(screen.getByRole('dialog', { name: 'Filtri' }))
}

test('filtra per motorizzazione nel pannello, e ordina dalla barra', async () => {
  const received = captureParams()
  renderRoute('/modelli')
  await screen.findByRole('heading', { name: 'F40' })

  const panel = openFilters()
  fireEvent.click(
    within(panel.getByRole('group', { name: 'Motorizzazione' })).getByRole(
      'button',
      { name: 'Ibrida' },
    ),
  )
  await waitFor(() => expect(received.params.get('powertrain')).toBe('ibrido'))

  fireEvent.change(screen.getByRole('combobox', { name: 'Ordina per' }), {
    target: { value: '-year' },
  })
  await waitFor(() => expect(received.params.get('sort')).toBe('-year'))
})

test('sceglie il periodo sulla linea dei decenni', async () => {
  const received = captureParams()
  renderRoute('/modelli')
  await screen.findByRole('heading', { name: 'F40' })

  const panel = openFilters()

  // Un decennio: dal suo primo al suo ultimo anno
  fireEvent.click(panel.getByRole('button', { name: "Anni '80" }))
  await waitFor(() => expect(received.params.get('year_from')).toBe('1980'))
  expect(received.params.get('year_to')).toBe('1989')

  // Un secondo decennio: il periodo si allarga fino a lui
  fireEvent.click(panel.getByRole('button', { name: "Anni '90" }))
  await waitFor(() => expect(received.params.get('year_to')).toBe('1999'))
  expect(received.params.get('year_from')).toBe('1980')
  expect(panel.getByRole('button', { name: "Anni '80" })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(panel.getByRole('button', { name: "Anni '70" })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
})

test('il pulsante dei filtri dice quanti sono attivi, e il pannello mostra quanti risultati darà', async () => {
  renderRoute('/modelli')
  await screen.findByRole('heading', { name: 'F40' })

  const panel = openFilters()
  fireEvent.click(panel.getByRole('button', { name: 'Elettrica' }))

  expect(
    await screen.findByRole('button', { name: 'Filtri, 1 attivo' }),
  ).toBeInTheDocument()

  fireEvent.click(panel.getByRole('button', { name: 'Mostra 2 risultati' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('mostra i filtri della scheda come etichette, e li toglie uno alla volta', async () => {
  const received = captureParams()
  renderRoute('/modelli?powertrain=ibrido&year_from=1960&year_to=1979')
  await screen.findByRole('heading', { name: 'F40' })

  const active = within(screen.getByRole('list', { name: 'Filtri attivi' }))
  expect(
    active.getByRole('button', { name: "Togli il filtro Anni '60 – Anni '70" }),
  ).toBeInTheDocument()

  fireEvent.click(
    active.getByRole('button', { name: 'Togli il filtro Ibrida' }),
  )

  await waitFor(() => expect(received.params.get('powertrain')).toBeNull())
  expect(received.params.get('year_from')).toBe('1960')
})

test('salta direttamente a una pagina con il suo numero', async () => {
  server.use(
    http.get('http://localhost:8000/api/models', ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get('page') ?? 1)

      return HttpResponse.json({
        ...modelsPage,
        meta: {
          ...modelsPage.meta,
          current_page: page,
          last_page: 9,
          total: 208,
        },
      })
    }),
  )

  renderRoute('/modelli')
  const pages = within(
    await screen.findByRole('navigation', { name: "Pagine dell'archivio" }),
  )

  // Dalla prima pagina si vedono le prime due e l'ultima: le altre sono "…"
  expect(
    pages.getByRole('button', { name: 'Vai alla pagina 1' }),
  ).toHaveAttribute('aria-current', 'page')
  expect(
    pages.queryByRole('button', { name: 'Vai alla pagina 5' }),
  ).not.toBeInTheDocument()

  fireEvent.click(pages.getByRole('button', { name: 'Vai alla pagina 9' }))

  expect(await screen.findByText('Pagina 9 di 9')).toBeInTheDocument()
})
