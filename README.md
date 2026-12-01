# Ferrary

Il sito dell'archivio **Ferrary**: tutte le Ferrari, dalle stradali alle Formula 1, raccontate modello per modello.
Comprende il sito pubblico e l'area riservata in cui lo staff cura il catalogo. I dati arrivano da [ferrary-api](https://github.com/matteolepera/ferrary-api).

## Funzionalità

**Sito pubblico**

- Archivio di oltre 200 modelli, con ricerca, filtri per famiglia, periodo e tipo di veicolo, e ordinamento.
- Scheda di ogni modello: versioni, dati chiave, scheda tecnica completa, galleria, risultati in gara, designer e piloti, predecessori e successori.
- La storia della Ferrari su una linea del tempo, decennio per decennio.
- Cataloghi di motori, designer e piloti.
- Interfaccia in italiano e in inglese, pensata per desktop e telefono.

**Area riservata**

- Pannello con lo stato del catalogo, le pubblicazioni in arrivo e le schede da completare.
- Editor di modelli, versioni, motori, designer e piloti, organizzato per sezioni.
- Caricamento e ordinamento delle foto, con anteprima e avanzamento.
- Pubblicazione immediata o programmata, cestino e ripristino.
- Gestione dello staff e registro delle modifiche, con azioni visibili in base al ruolo.

L'area riservata è progettata per schermi di almeno 700 pixel.

## Tecnologie

- **React 19** e **TypeScript**, con **Vite**
- **Tailwind CSS** per lo stile e **Phosphor** per le icone
- **TanStack Query** per il caricamento e la cache dei dati
- **React Router** per la navigazione e **i18next** per le traduzioni
- **Vitest**, **Testing Library** e **MSW** per i test, che simulano l'API

## Architettura

```text
src/
├── api/          chiamate all'API, una funzione per endpoint
├── hooks/        dati e azioni per i componenti, con cache e aggiornamenti
├── components/   interfaccia del sito pubblico e dell'area riservata (admin/)
├── pages/        una pagina per indirizzo, pubbliche e admin
├── i18n/         testi in italiano e in inglese
└── types/        forma dei dati ricevuti dall'API
```

In sviluppo Vite inoltra all'API le richieste `/api`, `/sanctum` e `/storage`: il browser comunica con un solo indirizzo e il login dello staff funziona senza configurazioni aggiuntive.

## Avvio in locale

Requisiti: Node.js 20.19 o successivo, e [ferrary-api](https://github.com/matteolepera/ferrary-api) avviata su `localhost:8000`.

```bash
git clone https://github.com/matteolepera/ferrary-web.git
cd ferrary-web
npm install
npm run dev
```

Il sito è disponibile su <http://localhost:5173>, e l'area riservata su <http://localhost:5173/admin>.

## Comandi utili

| Comando         | Descrizione                                    |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | Avvia il server di sviluppo                    |
| `npm run check` | Formattazione, lint, controllo dei tipi e test |
| `npm run build` | Crea la versione di produzione in `dist/`      |

Per la produzione, imposta in `.env` l'indirizzo dell'API (`VITE_API_URL`) e, nell'API, quello del sito (`FRONTEND_URL` e `SANCTUM_STATEFUL_DOMAINS`).
