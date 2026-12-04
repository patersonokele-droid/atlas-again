# Atlas & Elsewhere

A responsive, international travel discovery experience built with **JavaScript, React, JSX, Vite and Express**. No TypeScript source or compiler is required.

## Open in VS Code

Extract the project and open the folder containing `package.json` in VS Code. The archive includes the source, images, local country data, license, JavaScript editor settings and dependency lockfile. It excludes `.env` credentials, Git history, `node_modules`, generated build files and nested ZIP files.

Requires Node.js 22.9+ and pnpm. In the VS Code terminal:

```sh
pnpm install
pnpm dev
```

The first `pnpm dev` automatically creates a local `.env` from `.env.example` if the file is missing; it never overwrites an existing `.env`. Stop the app, open `.env` in VS Code, and enter your keys: `REST_COUNTRIES_API_KEY=your_key_here`, `OPENWEATHER_API_KEY=your_key_here`, and `RAPIDAPI_KEY=your_rapidapi_key`. Save the file and restart `pnpm dev`. On Windows PowerShell, you can also create the file manually with `Copy-Item .env.example .env`. Never commit or share `.env`; it is ignored by Git and excluded from the project ZIP.

The app opens on port 3000 by default. `pnpm build` creates the production frontend in `public/` for Vercel's static CDN; `pnpm preview` previews that build. `pnpm start` runs the standalone Express server and serves the same build. The source-download archive is regenerated automatically before `pnpm dev` and `pnpm build`.

## API configuration

`pnpm dev` and `pnpm start` load the root `.env` into the Express server at startup. `REST_COUNTRIES_API_KEY`, `OPENWEATHER_API_KEY` and `RAPIDAPI_KEY` are read only by the server. They stay out of browser code and generated ZIPs. The environment template contains blank placeholders only. OpenWeather current conditions and forecasts proxy through `/api/weather` and `/api/forecast`; Lisbon is the default weather location when a key is configured. For a hosted Preview, set keys as protected server-side project secrets; the local `.env` file is not uploaded.

With `REST_COUNTRIES_API_KEY` set, the Express server calls the current `https://api.restcountries.com/countries/v5` API using a server-only `Authorization: Bearer …` header. It paginates the country list and adapts v5 records for the app; the key is never sent to the browser. The former v1–v4 endpoints are deprecated. Without a configured or valid key, the app uses its bundled 250-country directory in `public/data/countries-fallback.json`. See the [REST Countries v5 docs](https://restcountries.com/docs/countries) and [version guide](https://restcountries.com/docs/countries/api-versions).

Searches for non-capital cities and locations use the server route `/api/places/search`, which queries the keyless Open-Meteo Geocoding API and maps matches to countries in the bundled directory. Place lookup is an optional online enhancement; country names and capitals remain searchable if it is unavailable. Open-Meteo's free geocoding service is for non-commercial use; see its [official documentation](https://open-meteo.com/en/docs/geocoding-api).

Currency conversion uses live Frankfurter reference rates and shows the rate source/date. The bundled fallback dataset is derived from `world-countries` 5.1.0 and is available under the Open Database License 1.0; see `public/data/LICENSE.world-countries.txt`.

## Booking.com hotel search

Hotel search uses DataCrawler's Booking COM API through RapidAPI at `booking-com15.p.rapidapi.com`. The app first looks up destinations at `/api/v1/hotels/searchDestination?query=...` and displays selectable results. After a destination is selected, it searches `/api/v1/hotels/searchHotels` with that result's `dest_id` and `search_type`, your check-in and check-out dates, adults, rooms, and optional child ages. The app displays real hotel listings and any available photos, price and review details. The API returns some hotel details nested under each result's `property` object. Its hotel-search language parameter uses the supported `en-us` value. This integration retrieves availability and prices; it does not complete bookings.

For a hosted Preview, add `RAPIDAPI_KEY` in protected project settings. For local VS Code use, set `RAPIDAPI_KEY=your_rapidapi_key` in your ignored `.env` file. The key is only sent from Express to RapidAPI and is never stored in browser settings. See the [DataCrawler Booking COM API docs](https://rapidapi.com/DataCrawler/api/booking-com15).

## Project structure

- `src/App.jsx`, `src/main.jsx`, `src/styles.css`: React interface and styling.
- `server/index.js`: Express API app and server-only provider integrations.
- `index.js`: Vercel Express Function entry point.
- `scripts/dev-server.js`: local Express + Vite middleware development server.
- `scripts/package-project.js`: creates the downloadable ZIP while excluding secrets and generated folders.
- `public/`: images, route manifest, offline country data, license and generated ZIP location.
- `jsconfig.json`: JavaScript/JSX editor hints for VS Code.


## Deploy to Vercel (GitHub)

This project uses one Express application for all `/api/*` routes. The root `index.js` exports that Express app for Vercel's Node.js Function runtime. Vercel handles the function lifecycle; do not configure `npm start` as a long-running server command. The Vite production build writes `index.html` and hashed assets into `public/`, which Vercel serves through its static CDN. The API keys are read from `process.env` inside the server only.

1. Push the project folder (the folder containing `package.json`, `index.js`, and `vercel.json`) to GitHub.
2. In Vercel, import that GitHub repository. Set **Root Directory** to the folder containing this project's `package.json` if it is nested in the repository.
3. The included `vercel.json` explicitly selects the **Express** framework (so Vercel does not treat this as a Vite-only static app) and runs `pnpm run build`. Do not set a separate Output Directory; Vercel serves the generated files from `public/` and detects the root Express entry point.
4. Open **Project → Settings → Environment Variables** and add these exact names:

   - `OPENWEATHER_API_KEY`
   - `RAPIDAPI_KEY`
   - `REST_COUNTRIES_API_KEY`

   Paste only each provider's actual key as its value. Do not prefix these names with `VITE_`. Select **Production** and **Preview** if you want the integrations to work in both deployment types. Development is optional for Vercel CLI use.
5. Save the variables, then trigger a **new deployment** (Redeploy the latest commit or push a new commit). Environment variable changes do not update deployments that have already been built.
6. After deployment, open `/api/health` and `/api/status` on your deployed domain. `/api/status` returns only booleans and never returns credential values. All three should be `true` when all three keys are configured in the active deployment environment.

Example checks (replace the domain with your deployment URL):

```sh
curl https://YOUR-DOMAIN.vercel.app/api/health
curl https://YOUR-DOMAIN.vercel.app/api/status
curl "https://YOUR-DOMAIN.vercel.app/api/weather?city=Lisbon"
curl "https://YOUR-DOMAIN.vercel.app/api/forecast?city=Lisbon"
curl "https://YOUR-DOMAIN.vercel.app/api/places/search?name=Lisbon"
curl "https://YOUR-DOMAIN.vercel.app/api/countries"
curl "https://YOUR-DOMAIN.vercel.app/api/booking/destinations?query=Paris"
```

For `/api/booking/hotels`, send a JSON `POST` request with a real `dest_id` and `search_type` returned by the destinations endpoint, valid future `arrival_date` and `departure_date`, integer `adults` and `room_qty`, a three-letter `currency_code`, and a valid `languagecode`. A provider may return quota, subscription, or input errors even when the key is configured; `/api/status` confirms presence, not provider validity or subscription access.

Vercel's Git deployment only includes environment variables assigned to that deployment's environment. If a Preview deployment shows `false` but Production is configured, add the same variable to Preview and redeploy that Preview. Never add credentials to React code, `VITE_*` variables, GitHub, or the downloadable source archive.
