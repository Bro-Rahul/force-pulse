# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@DESIGN.md

## Commands

- `npm run dev`: start the dev server at http://localhost:3000 (Turbopack)
- `npm run build`: production build (also runs type checking)
- `npm run lint`: ESLint (flat config in `eslint.config.mjs`, using `eslint-config-next` core-web-vitals + typescript)
- `npx tsc --noEmit`: type-check only

No test framework is set up yet.

## Stack and project state

This is the frontend of "Pulse". A sibling `../backend` directory holds the backend. Stack: Next.js 16.5 (App Router), React 19.3, TypeScript (strict), Tailwind CSS v4.

- **Next.js 16 differs from older versions.** As `AGENTS.md` says, read the relevant guide in `node_modules/next/dist/docs/` (`app/`, `architecture/`, `index.md`, `llms.txt`) before writing Next.js code. Don't rely on memory of older APIs.
- Routes live in `app/` at the repo root. There is no `src/` directory. The import alias `@/*` maps to the repo root.
- Route props use Next's generated global types, for example `LayoutProps<"/">` in `app/layout.tsx`. These types come from `.next/types` and `.next/dev/types`, so run `dev` or `build` once if they're missing.

## Config that affects how code is written (`next.config.ts`)

- `cacheComponents: true`: Cache Components mode is on. Data fetching and caching follow the `"use cache"` / Suspense model, not the old `fetch` cache options or route segment config. Check the docs in `node_modules/next/dist/docs/` before adding data fetching.
- `partialPrefetching: true` is enabled.
- `experimental.agentFeedback: true`: this is why `next dev` rewrites `AGENTS.md`. Commit `AGENTS.md` instead of reverting it.
- Tailwind v4 runs through a Turbopack loader rule (`@tailwindcss/turbopack` on `*.css`), not PostCSS, so there is no `postcss.config` or `tailwind.config`.

## Theme / UI

All UI must follow `DESIGN.md` (imported above). Tokens and reusable utilities (`btn`, `chip`, `card`, …) live in `app/globals.css`. Fonts (Alatsi, Instrument Sans, Source Code Pro) load via `next/font/google` in `app/layout.tsx`, and Material Symbols loads as a stylesheet there. Designs come from the Google Stitch project "Sports Tournament Management Platform" (Stitch MCP). Convert exported `light-*` class names to the semantic tokens.

## Folder structure (layer-based — keep to it)

```
app/                      Routes only: page.tsx, layout.tsx, loading/error files. Keep them thin.
components/
  <page>/                 Components used by one page only, e.g. components/home/, components/tournaments/
  common/
    ui/                   Shared visual building blocks used by 2+ pages (Icon, Button, Modal, Header…)
    utility/              Shared non-visual helper components (providers, conditional wrappers, portals)
hooks/                    Custom React hooks, use-*.ts. They run client-side, so only "use client" components call them.
services/                 All HTTP calls to the backend
  http-client.ts          `http.get/post/put/patch/delete` + `ApiError`. The only place that calls fetch on the API.
  <feature>.service.ts    One file per backend area, e.g. auth.service.ts, tournament.service.ts
constants/                Fixed values, with no React and no fetching
  routes.ts               Every route: ROUTES for static paths, functions for dynamic ones
  images.ts, icons.ts     IMAGES (src/alt/size of files in public/images), ICONS (Material Symbols names)
  site.ts, navigation.ts  Brand copy (SITE), header/footer links
  sports.ts               Sport labels/icons, status labels
  <page>.ts               Fixed content arrays for one page, e.g. home.ts
types/                    Shared TypeScript types: API request/response DTOs (api.ts, <feature>.ts)
utils/                    Plain functions with no React, e.g. cn.ts, formatters
```

- **Dependency direction:** `app → components → hooks → services → constants/types/utils`. Never import upward: services must not import components or hooks, and `components/common` must not import from a page folder.
- **Where a component goes:** it starts in `components/<page>/`. Move it to `components/common/ui/` once a second page needs it.
- **Routes:** a page's `app/<route>/page.tsx` composes sections from `components/<route>/`. Example: `app/page.tsx` → `components/home/`.
- **Naming:** kebab-case file names (`event-card.tsx`, `use-auction.ts`, `tournament.service.ts`), PascalCase component exports, and named exports everywhere except Next's `page`/`layout` defaults.
- **Constants:** don't hardcode paths, image sources, icon names or fixed UI copy arrays in components. Import them from `constants/`. Export names are UPPER_SNAKE (`ROUTES`, `HERO_STATS`). Component-only styling maps, such as badge class names, stay in the component.
- **Route links:** every `href`, `Link` and `router.push` uses `constants/routes.ts`. When you add a page, add its path to `ROUTES`. For a dynamic segment (`[id]`), add a builder function that encodes the value, e.g. `` tournament: (id: string) => `/tournaments/${encodeURIComponent(id)}` ``.
- **HTTP:** feature services wrap `http` with typed functions, e.g. `getTournaments = () => http.get<Tournament[]>("/tournaments")`. Components and hooks call those functions, never `fetch` on the API directly. Errors throw `ApiError` with `status`, `code` and `fieldErrors`, taken from the backend's `ErrorResponse` (`types/api.ts`).
- **Backend:** Spring Boot in `../backend`, served at `http://localhost:8080/v1/api` (context path `/v1/api`). The base URL comes from `NEXT_PUBLIC_API_BASE_URL` (see `.env.example`; local values go in `.env.local`). Auth is a JWT from `POST /auth/google`, sent as a Bearer token through the `token` option.
