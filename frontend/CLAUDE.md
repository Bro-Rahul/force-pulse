# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@DESIGN.md

## Commands

- `npm run dev`: dev server at http://localhost:3000 (Turbopack)
- `npm run build`: production build (also type-checks)
- `npm run lint`: ESLint (flat config in `eslint.config.mjs`: `eslint-config-next` core-web-vitals + typescript)
- `npx tsc --noEmit`: type-check only
- `npx shadcn add <component>`: add a shadcn/ui component into `components/ui/`

No test framework is set up.

## Stack

Frontend of "Pulse" (sports tournament / auction platform). The Spring Boot backend lives in the sibling `../backend` directory (same git repo, root is `..`).

Next.js 16.5 (App Router), React 19.3, TypeScript (strict), Tailwind CSS v4, shadcn/ui (`base-nova` style, built on `@base-ui/react`, not Radix), lucide-react icons. Also installed but not yet wired up: next-auth v4, react-hook-form + zod v4 (`@hookform/resolvers`), zustand.

- **Next.js 16 differs from older versions.** As `AGENTS.md` says, read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. Don't rely on memory of older APIs.
- No `src/` directory. The import alias `@/*` maps to the frontend root.
- Route props use Next's generated global types, e.g. `LayoutProps<"/">`. These come from `.next/types` / `.next/dev/types`, so run `dev` or `build` once if they're missing.

## Layout and config gotchas

- Root layout is `app/layout.tsx`; global CSS and the theme live in `app/globals.css`.
- `cn` comes from the `cn` npm package (shadcn's drop-in replacement for clsx + tailwind-merge). `lib/utils.ts` re-exports it; generated components may import it from `"cn"` directly.
  - `cn` doesn't know our theme tokens. It treats `text-label-lg` (a size) and `text-on-primary` (a colour) as conflicting and drops one, and it won't resolve `border-transparent` against `border-outline-variant`. Inside `cn()`/`cva`, use the `type-*` utilities for typography and set border colours per variant, never in the base.
- `next.config.ts`:
  - `cacheComponents: true`: Cache Components mode. Data fetching and caching use the `"use cache"` / Suspense model, not the old `fetch` cache options or route segment config. Read the docs before adding data fetching.
  - `partialPrefetching: true`.
  - `experimental.agentFeedback: true`: this is why `next dev` rewrites `AGENTS.md`. Commit `AGENTS.md` rather than reverting it.
  - Tailwind v4 runs through a Turbopack loader rule (`@tailwindcss/turbopack` on `*.css`), not PostCSS. There is no `postcss.config` or `tailwind.config`.

## Design

All UI follows `DESIGN.md` (imported above). It comes from the Stitch project "Sports Tournament Management Platform" (Stitch MCP). Stitch (Material 3) colour tokens are the theme (`primary`, `on-primary`, `secondary-container`, `surface-container-*`…); shadcn variable names only reference them, the type and spacing scale, and the `@utility` classes (`page-container`, `type-*`, `card-surface`, `chip`, `badge-*`…) are in `app/globals.css`. Fonts (Alatsi, Instrument Sans, Source Code Pro) load via `next/font/google` in `app/layout.tsx`.

## Backend

- Spring Boot (Maven: `./mvnw spring-boot:run` from `../backend`), PostgreSQL `forcepulse` on localhost:5432.
- Served at `http://localhost:8080/v1/api` (`server.servlet.context-path=/v1/api`).
- Auth: Google sign-in on the frontend. The Google token goes to `POST /auth/login` in exchange for a backend JWT, which is then sent as a Bearer token. Other endpoints so far: `/auth/onboarding`, `/user/profile/personal-detail`, `/admin/sports-roles` (controllers under `controllers/{auth,users,admin}`).
