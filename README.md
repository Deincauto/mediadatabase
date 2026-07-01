# Media Tracker

App personale per tracciare film, serie TV e videogiochi guardati/giocati, con dati recuperati automaticamente da TMDB e RAWG. PWA installabile su iPhone e Mac.

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- Supabase (database Postgres)
- TMDB API (film e serie) e RAWG API (videogiochi)
- Deploy su Vercel

## Setup locale

1. Installa le dipendenze:

   ```bash
   npm install
   ```

2. Copia `.env.example` in `.env.local` e compila i valori:

   ```bash
   cp .env.example .env.local
   ```

   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`: dal progetto Supabase (Settings > API)
   - `TMDB_API_KEY`: chiave API v3 da [themoviedb.org](https://www.themoviedb.org/settings/api)
   - `RAWG_API_KEY`: chiave da [rawg.io/apidocs](https://rawg.io/apidocs)
   - `APP_PASSWORD`: password a scelta per proteggere l'accesso all'app

3. Esegui una volta lo schema del database: apri il progetto Supabase → **SQL Editor** → incolla e lancia il contenuto di [`supabase/schema.sql`](supabase/schema.sql).

4. Avvia il server di sviluppo:

   ```bash
   npm run dev
   ```

   Apri [http://localhost:3000](http://localhost:3000).

## Deploy su Vercel

1. Importa questa repo su [vercel.com/new](https://vercel.com/new).
2. Aggiungi le stesse variabili d'ambiente di `.env.local` nelle impostazioni del progetto Vercel (Settings → Environment Variables).
3. Deploy. Ad ogni push su `main` Vercel farà un nuovo deploy automatico.

## Funzionalità

- Aggiunta titoli con ricerca automatica su TMDB (film/serie) o RAWG (videogiochi): copertina, anno, sinossi, generi, regista/durata o sviluppatore/piattaforme vengono compilati automaticamente.
- Dati personali per titolo: stato, voto (1-10), note, data di completamento.
- Lista con filtri (tipo, genere, stato, anno), ordinamento e ricerca testuale.
- Installabile come PWA su iPhone (Safari → Condividi → Aggiungi a Home) e Mac.
- Accesso protetto da una password condivisa (nessuna gestione utenti).
