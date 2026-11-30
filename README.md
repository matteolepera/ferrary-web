# Ferrary

Il sito di **Ferrary**, l'archivio di tutte le Ferrari, con l'area admin per gestirlo.
Mostra i dati dell'API, **[ferrary-api](https://github.com/matteolepera/ferrary-api)**, che va installata e avviata prima di questo.

## Cosa serve

- L'**API accesa**: segui il README di [ferrary-api](https://github.com/matteolepera/ferrary-api) fino al comando `composer dev`.
- **Node.js**: è già incluso in Laravel Herd, installato per l'API.

## Installazione

Lascia aperto il terminale dell'API e aprine **un secondo**. Esegui i comandi uno alla volta.

**1. Scarica il progetto ed entra nella sua cartella**

```bash
git clone https://github.com/matteolepera/ferrary-web.git
cd ferrary-web
```

Non hai Git? Su GitHub premi **Code → Download ZIP**, estrai la cartella e, nel terminale, entraci con `cd`.

**2. Scarica le librerie del progetto**

```bash
npm install
```

Un avviso `npm warn install-scripts` su **msw** è normale e si può ignorare.

## Avvio

```bash
npm run dev
```

Il sito è su <http://localhost:5173> finché il terminale resta aperto.
L'area admin è su <http://localhost:5173/admin>: entra con `MASTER_EMAIL` e `MASTER_PASSWORD` scelte nel file `.env` dell'API.

## Se qualcosa non va

- **Le auto non compaiono**: l'API è spenta, avviala con `composer dev` nella sua cartella.
- **Il login non funziona**: apri il sito proprio da <http://localhost:5173>, non da `127.0.0.1` né da un'altra porta.
- **`npm` non trovato**: chiudi e riapri il terminale.

## Per gli sviluppatori

`npm run check` controlla il codice ed esegue i test, che non hanno bisogno dell'API.
`npm run build` prepara il sito da pubblicare in `dist/`: prima indica l'indirizzo dell'API in `VITE_API_URL`, nel file `.env`, e quello del sito in `FRONTEND_URL` e `SANCTUM_STATEFUL_DOMAINS`, nel `.env` dell'API.
