# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project context

A small React learning project: a movie browser (search + favorites list backed by localStorage). The frontend half of Ken's fullstack portfolio piece — the backend is the **Nextflix** NestJS API at `~/my_workspace/Nextflix`, which proxies TMDB and normalizes responses to camelCase. This app talks to Nextflix, never to TMDB directly.

Ken is using it to build React fundamentals (component composition, hooks, Context, routing) before moving on to Next.js. Treat this as a **learning codebase** — when explaining changes, lean into the *why* of React patterns (Context vs. prop drilling, effect dependencies, render-phase rules), not just the *what*.

CSS is Ken's weakest area; when touching `src/css/*.css`, re-derive from box model / cascade / flex/grid rather than assuming familiarity.

## Commands

Package manager is **pnpm** (see `pnpm-lock.yaml`).

| Task | Command |
|---|---|
| Dev server (HMR) | `pnpm dev` |
| Production build | `pnpm build` — runs `tsc -b` then `vite build`; the type-check is part of the build, so a build failure may be a TS error, not a bundling error |
| Lint | `pnpm lint` |
| Preview production build | `pnpm preview` |

No test runner is configured. If adding tests, propose the setup (Vitest is the natural fit for Vite) before scaffolding.

## Architecture

Single-page app, two routes, no backend of our own — TMDB is the only data source.

```
main.tsx              BrowserRouter wraps everything
└── App.tsx           MovieContextProvider wraps NavBar + <Routes>
    ├── NavBar        Static links: "/" and "/favorites"
    ├── Home          Lists popular movies; search swaps the list (Nextflix /movies/popular | /movies/search)
    ├── Favorites     Reads from MovieContext; renders empty-state if list is empty
    └── MovieDetail   /movies/:id — full MovieDetail entity (Nextflix /movies/:id)
```

**State model — read this before touching state:**

- `MovieContext` (`src/contexts/MovieContext.tsx`) is the **only** shared state. It owns the `favorites: Movie[]` array and the add/remove/isFavorite helpers.
- Persistence is two `useEffect`s: one loads from `localStorage` on mount, one writes back on every `favorites` change. There is no debounce — every favorite toggle writes synchronously.
- `Home` keeps its own local state (`search`, `movies`, `loading`, `error`); it does **not** go through Context. Movie data is fetched on mount and replaced on search submit.
- `MovieCard` reads Context to decide heart fill + toggle. It does not lift state up.

If you find yourself adding a new piece of shared state, decide deliberately: local state, lift to nearest parent, or extend `MovieContext`. Don't reach for a state library here — the surface is too small.

**Data layer:**

- `src/services/api.ts` — `getPopularMovies` / `searchMovies` hit Nextflix (`/movies/popular`, `/movies/search`). No Bearer token client-side — Nextflix holds it. Base URL comes from `VITE_API_BASE_URL` (see `.env`). A shared `request<T>()` helper checks `response.ok` and throws a typed `ApiError` (with `.status` and `.errorCode` from the Nextflix error envelope) — consumers can `instanceof ApiError` to show specific messages.
- `src/types/movie.ts` — `Movie` and `MovieSearchResult` mirror Nextflix's `movie.entity.ts` (camelCase, nullable `posterPath`/`backdropPath`). If Nextflix adds a field, declare it here only when the UI actually reads it.
- `src/vite-env.d.ts` — augments `ImportMetaEnv` so `import.meta.env.VITE_API_BASE_URL` is typed as `string`, not `string | undefined`.

**Routing:** `react-router-dom` v7. Routes live in `App.tsx`. The NavBar uses `<Link>`, not `<NavLink>` — there's no active-link styling yet. `MovieCard` wraps its poster+info in a `<Link to="/movies/:id">`; the favorite button is a sibling inside `.movie-overlay` which uses `pointer-events: none` so clicks pass through to the Link, with the button itself re-enabling `pointer-events: auto`. Don't restructure this without re-verifying both navigation and favorite-toggle still work.

## Conventions

- TypeScript strict mode is on, plus `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `verbatimModuleSyntax`. **Type-only imports must use `import type`** (e.g. `import type { Movie } from '...'`) — the existing code already does this.
- ESLint uses the flat config (`eslint.config.js`) with `react-hooks` and `react-refresh/vite` rules. `react-refresh/only-export-components` means files that export components shouldn't also export non-component values that get hot-reloaded — keep helpers in non-component files.
- One CSS file per component/page in `src/css/`, imported from the component that owns it. Class names are kebab-case, scoped by intent (`.movie-card`, `.movies-grid`), no CSS modules / no Tailwind.
- Vite uses `@vitejs/plugin-react-swc` (SWC, not Babel) — React Compiler is **not** available here. Don't suggest adding `'use memo'` or relying on the compiler.

## Dev workflow

The Nextflix API must be running on port 3000 (`pnpm start:dev` in `~/my_workspace/Nextflix`). React dev server runs on Vite's default 5173. CORS on Nextflix is `origin: '*'`, so no proxy is needed. If you change the API location, override `VITE_API_BASE_URL` in `.env.local` (gitignored via `*.local`).

## Known gotchas

- **`erasableSyntaxOnly` is on.** No parameter-properties (`constructor(public x: T)`), no `enum`, no namespaces. Use plain field declarations + explicit assignment in constructors — see `ApiError` in `src/services/api.ts`.
- **`MovieContext` is not yet file-split.** The hook export `useMovieContext` is silenced with an `eslint-disable-next-line react-refresh/only-export-components` comment. If the context grows, split into `MovieContext.ts` (createContext + hook) and `MovieContextProvider.tsx` (component) instead of stacking more disables.
- **Favorites loaded via `useState` lazy initializer**, not a mount-effect — this is the modern React pattern for "hydrate state from localStorage on first render." The `react-hooks/set-state-in-effect` lint rule enforces it.
- **Nullable poster:** Nextflix returns `posterPath: string | null`. `MovieCard` renders `.movie-poster-placeholder` (gray gradient + "No Image" label + title) when null. Don't drop the null check — TS strict mode will catch it but the UX matters.

## When working here

- Small changes: just do them, explain after.
- Adding new state, a new route, a state library, or restructuring Context: propose a plan first.
- This is Ken's React learning project — if a change introduces a pattern that's worth understanding (memoization, ref forwarding, effect cleanup, suspense, etc.), explain the concept before/alongside the diff.
