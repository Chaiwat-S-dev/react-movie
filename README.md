# react-movie

The frontend half of a fullstack movie browser. The backend is **[Nextflix](https://github.com/Chaiwat-S-dev/Nextflix-API)**, a NestJS service that proxies TMDB and normalizes responses to camelCase. This app talks to Nextflix, never to TMDB directly.

Built with **React 19 + TypeScript + Vite (SWC) + React Router v7**.

## Features

- Browse popular movies, filter by genre
- Search movies by title
- Trending tab with day / week toggle
- Movie detail page (`/movies/:id`) with backdrop, poster, tagline, runtime, rating, genres, overview
- Favorites list persisted to `localStorage`

## Local development

Prereqs: **Node 20+**, **pnpm**, and **Nextflix** running on `http://localhost:3000`.

```bash
pnpm install
cp .env.example .env.local        # or just edit .env directly
pnpm dev                          # http://localhost:5173
```

The Nextflix backend must be running for the app to work — see [`~/my_workspace/Nextflix`](https://github.com/Chaiwat-S-dev/Nextflix-API#local-development) for setup.

## Environment variables

| Variable | Required | Notes |
|---|---|---|
| `VITE_API_BASE_URL` | yes | Nextflix backend URL with `/api` suffix, no trailing slash |

Vite only exposes vars prefixed with `VITE_` to client code. The Nextflix Bearer token does **not** belong in this app — it's held server-side by Nextflix.

## Build

```bash
pnpm build       # tsc -b && vite build → dist/
pnpm preview     # serve dist/ locally to sanity-check the production bundle
pnpm lint        # eslint
```

`pnpm build` runs `tsc -b` first; a build failure is often a TypeScript error rather than a bundler issue.

## Deploy to Vercel

1. Push the repo to GitHub (already done if you cloned this).
2. In Vercel, import the repo. Vercel auto-detects Vite — keep the defaults (build `pnpm build`, output `dist`).
3. Set the environment variable:
   - **`VITE_API_BASE_URL`** = `https://nextflix-api-lake.vercel.app/api` (or your own Nextflix deployment URL with `/api` suffix)
4. Deploy.

The included `vercel.json` rewrites all paths to `/` so React Router can handle client-side routes like `/movies/603` and `/trending` without hitting Vercel's 404.

## Architecture notes

See [`CLAUDE.md`](./CLAUDE.md) for context on:

- The Context-based favorites model and why it's not lifted to a state library
- Why `MovieCard` wraps content in `<Link>` with a `pointer-events` swap on the favorite overlay
- TypeScript `erasableSyntaxOnly` gotchas (no parameter properties, no enums)
- The `react-hooks/set-state-in-effect` rule and how `MovieDetail` derives `isValidId` during render to satisfy it
