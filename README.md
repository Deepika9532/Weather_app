<<<<<<< HEAD
# ☁️ WeatherApp – Smart Weather Forecast Application

A responsive weather dashboard built with **React 18 + TypeScript + Vite**, styled with hand-written CSS3 (glassmorphism, deep-navy/sky-blue palette), powered by the **OpenWeatherMap API**, and covered by a **Vitest + React Testing Library** suite.

## Features

| Area | What you get |
|---|---|
| Dashboard | Current temperature, city + country, condition, animated SVG illustration, feels-like, min/max |
| City search | Worldwide search, debounced suggestions (OWM Geocoding), keyboard navigation, graceful "city not found" |
| Current location | Browser geolocation with clear messages for denied / unavailable / timeout |
| 24-hour forecast | Hourly temperature, condition, icon, rain probability |
| 7-day forecast | Min/max with range bar, condition, icon, rain probability |
| Details | Humidity, wind speed + direction, pressure, visibility, sunrise/sunset, UV index (One Call) |
| UX | °C/°F switch, light/dark theme, mobile-first layout, skeleton loading, error + retry, recent searches, favourite cities (persisted) |

## Quick start

```bash
# 1. Install
npm install

# 2. Configure your API key
cp .env.example .env
#   then edit .env and set VITE_OPENWEATHER_API_KEY (free key: https://home.openweathermap.org/api_keys)

# 3. Run
npm run dev          # http://localhost:5173
npm run build        # type-check + production build into dist/
npm run preview      # serve the production build
```

> New OpenWeatherMap keys can take up to ~2 hours to activate. Until then the app shows *"The weather service rejected the API key"*.

### Free plan vs One Call 3.0

| Setting | Endpoints used | Hourly | Daily | UV |
|---|---|---|---|---|
| `VITE_OPENWEATHER_USE_ONECALL=false` (default) | `/data/2.5/weather`, `/data/2.5/forecast` | 3-hour steps for 24 h | up to 5–6 days (aggregated) | – |
| `VITE_OPENWEATHER_USE_ONECALL=true` | adds `/data/3.0/onecall` | 24 × 1 h | 7 days | ✓ |

If One Call is enabled but your key isn't subscribed, the app automatically falls back to the free endpoints.

## Testing

```bash
npm test               # run the full suite once
npm run test:watch     # watch mode
npm run test:coverage  # coverage report (text + coverage/index.html)
npm run typecheck      # TypeScript strict check
```

The suite has **72 tests in 9 files**; every request is mocked, so the tests never touch the real network and need no API key.

| File | Covers |
|---|---|
| `weatherApi.test.ts` | Weather API service: params, caching/TTL, request de-duplication, HTTP 401/404/429/500 mapping, network failure, missing key, One Call + fallback |
| `SearchBar.test.tsx` | City search: suggestions, keyboard selection, free-text submit, debouncing, API failure, recent searches, location button |
| `temperature.test.ts` | Temperature conversion and rounding |
| `format.test.ts`, `mappers.test.ts` | Weather data formatting (wind, visibility, timezones, UV) and API → model mapping |
| `components.test.tsx` | Dashboard components, loading skeleton, error component |
| `WeatherDashboard.test.tsx` | Integration: loading → success, invalid city, error + retry, geolocation success/denied, favourites, °C/°F, history restore, missing key |
| `favorites.test.ts` | Favourite cities (add/remove/toggle/dedupe/persist/corrupt storage/cap) and recent history |
| `units.test.tsx` | Celsius/Fahrenheit switching, persistence, theme toggle |

## Project structure

```
src/
├── components/   Presentational, memoised UI (CurrentWeatherCard, HourlyForecast, DailyForecast,
│                 WeatherDetails, SearchBar, FavoritesList, Header, WeatherIcon, LoadingSkeleton, ErrorMessage, EmptyState)
├── pages/        WeatherDashboard – wires hooks to components
├── services/     weatherApi (HTTP + cache), mappers (raw OWM → app model), errors, geolocation
├── hooks/        useWeather, useCitySuggestions, useFavorites, useRecentSearches, useSettings (°C/°F + theme), useLocalStorage, useDebounce
├── types/        Domain models + raw API payload types
├── utils/        Pure helpers: temperature, format, storage
├── assets/       styles.css (theme tokens, glassmorphism, animations)
├── tests/        setup, fixtures, testUtils and all test files
├── App.tsx
└── main.tsx
```

## Key design decisions

- **Celsius is the single source of truth.** The API is always called with `units=metric`; conversion happens only at render time (`utils/temperature.ts`). Switching °C/°F therefore never makes an API call.
- **Avoid unnecessary API calls.** `services/weatherApi.ts` keeps a 10-minute response cache and shares in-flight promises, so re-selecting a city, clicking a favourite, or React StrictMode double effects don't hit the API again. Suggestions are debounced (350 ms) and stale requests are aborted with `AbortController`.
- **Clean layering.** Components never call `fetch`; they receive mapped `WeatherBundle` data. Raw OWM shapes are confined to `services/mappers.ts`, so an API change touches one file.
- **Errors are typed.** `WeatherApiError` carries a code (`NOT_FOUND`, `UNAUTHORIZED`, `RATE_LIMIT`, `NETWORK`, `MISSING_KEY`, …) and a user-friendly message. `useWeather` remembers the last request so **Try again** repeats exactly what failed.
- **Timezone-correct times.** Sunrise, sunset, hours and day names are rendered in the *city's* local time using OWM's timezone offset, not the browser's.
- **Re-render control.** Display components are wrapped in `React.memo`, callbacks use `useCallback`, and the settings context value is memoised.
- **Accessibility.** ARIA combobox/listbox for search, `role="alert"` for errors, `role="status"` for loading, labelled icon buttons, and `prefers-reduced-motion` support.

### Testing decisions

- `fetch` is replaced by a **router-style mock** (`mockFetch(handler)`) in `tests/testUtils.tsx`, so each test describes a fake backend instead of a fragile sequence of responses.
- Tests query by **role and accessible name**, the way a user finds things, rather than by CSS classes.
- `tests/setup.ts` resets env vars, localStorage and the API cache before every test, so **tests are independent** and can run in any order.
- Shared **fixtures** (`tests/fixtures.ts`) keep payloads realistic and in one place.

## Security

- The API key is read from `import.meta.env.VITE_OPENWEATHER_API_KEY`; `.env` is git-ignored and `.env.example` holds only a placeholder.
- Note: any `VITE_` variable is embedded in the browser bundle. That is normal for OpenWeatherMap's public keys, but for a strictly secret key put a small server-side proxy in front of the API.

## Git

The repository is initialised with a step-by-step commit history (`git log --oneline`). To publish it to GitHub:

```bash
git remote add origin https://github.com/<you>/weather-app.git
git push -u origin main
```

Weather data © [OpenWeatherMap](https://openweathermap.org/).
=======
# Weather_app
A responsive Weather App that provides real-time weather information, temperature, humidity, wind speed, and weather forecasts using a weather API.
>>>>>>> e7d7f61848d8440559b791e7d90f76bae86746eb
