# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@DESIGN.md

## Commands

- `npm run dev`: dev server at http://localhost:3000 (Turbopack)
- `npm run build`: production build (also type-checks)
- `npm run lint`: ESLint (flat config in `eslint.config.mjs`: `eslint-config-next` core-web-vitals + typescript)
- `npx tsc --noEmit`: type-check only
- `npx shadcn add <component>`: add a shadcn/ui component into `common/components/ui/` (paths are set in `components.json`)

No test framework is set up.

## Stack

Frontend of "Pulse" (sports tournament / auction platform). The Spring Boot backend lives in the sibling `../backend` directory (same git repo, root is `..`).

Next.js 16.5 (App Router), React 19.3, TypeScript (strict), Tailwind CSS v4, shadcn/ui (`base-nova` style, built on `@base-ui/react`, not Radix), lucide-react icons, next-auth v4, react-hook-form + zod v4 (`@hookform/resolvers`), zustand.

- **Next.js 16 differs from older versions.** As `AGENTS.md` says, read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. Don't rely on memory of older APIs.
- No `src/` directory. The import alias `@/*` maps to the frontend root.
- Route props use Next's generated global types, e.g. `LayoutProps<"/">`. These come from `.next/types` / `.next/dev/types`, so run `dev` or `build` once if they're missing.

## Layout and config gotchas

- Root layout is `app/layout.tsx`; global CSS and the theme live in `app/globals.css`.
- `cn` comes from the `cn` npm package (shadcn's drop-in replacement for clsx + tailwind-merge). `common/lib/utils.ts` re-exports it; generated components may import it from `"cn"` directly.
  - `cn` doesn't know our theme tokens. It treats `text-label-lg` (a size) and `text-on-primary` (a colour) as conflicting and drops one, and it won't resolve `border-transparent` against `border-outline-variant`. Inside `cn()`/`cva`, use the `type-*` utilities for typography and set border colours per variant, never in the base.
- `next.config.ts`:
  - `cacheComponents: true`: Cache Components mode. Data fetching and caching use the `"use cache"` / Suspense model, not the old `fetch` cache options or route segment config. Read the docs before adding data fetching.
  - `partialPrefetching: true`.
  - `experimental.agentFeedback: true`: this is why `next dev` rewrites `AGENTS.md`. Commit `AGENTS.md` rather than reverting it.
  - Tailwind v4 runs through a Turbopack loader rule (`@tailwindcss/turbopack` on `*.css`), not PostCSS. There is no `postcss.config` or `tailwind.config`.

## Folder structure (always follow this)

Code is grouped by **feature**, not by layer. There are no root-level `components/`, `hooks/`, `types/`… folders: everything goes in `features/<feature>/` or `common/`.

```
app/                  Routes only: pages, layouts, loading/error files, API routes
features/<feature>/   Everything that belongs to one feature
common/               Code shared by several features
```

Features so far: `admin`, `auctions`, `auth`, `home`, `onboarding`, `organise`, `profile`, `teams`, `tournaments`.

`features/<feature>/` and `common/` have the same folders inside. Add only the ones that are needed:

| Path | What goes in it |
|---|---|
| `components/` | Components. Each tab or sub-screen gets a subfolder (`auctions/components/players/`, `teams/components/settings/`); components shared by several of the feature's screens (cards, field groups) sit directly in `components/` |
| `hooks/` | Hooks and zustand stores |
| `types/` | Types used in more than one place: API requests and responses, form options. Props used by one component stay in its file |
| `validators/` | Zod schemas, each with its `z.infer` type exported from the same file (`teamValidator`, `TeamValidatorType`) |
| `services/*.service.ts` | Business logic with no fetching: transforming and formatting data, form values ↔ API requests |
| `repository/*.repo.ts` | All API fetching, and nothing else |
| `constants/` | Constants |
| `actions.ts` | The feature's Server Actions |
| `data.ts` | The feature's server loaders (read the session, call the repository) |

Only in `common/`:

- `components/form/` (fields), `components/layout/` (header, footer), `components/providers/`, `components/ui/` (shadcn).
- `lib/`: app plumbing (`utils`, `serverAction`, `formErrors`), and `lib/auth/` for the NextAuth options and token check.
- `data.ts`: `requireSessionUser` and `getSportsTree`, which most features need.

Rules:

- `common/` never imports from `features/` or `app/`. Something a second feature needs moves to `common/`, unless it clearly belongs to one feature (a team's or tournament's API types, `TournamentCard`); then import it from that feature.
- `features/` never imports from `app/`.
- Import with `./` from the same folder and `@/features/…` or `@/common/…` otherwise.
- `organise` holds what creates and manages tournaments. It reads them through the `tournaments` types, services and repository.

## Server and client components (always follow this)

- Everything is a server component unless it needs the browser: state, effects, event handlers, forms, browser APIs. Only then add `"use client"`, to the smallest component that needs it.
- `page.tsx` renders the page: headings, bands, section cards, lists and detail views (directly or through server components). Don't leave it as a wrapper around one client component.
- Static content shows straight away. Put `<Suspense>` with a skeleton around only the part that reads the session or fetches, never the whole page.
- Render lists and cards on the server, also inside something interactive: pass them to the client component as `children` or as a prop. `SportFilter` only chooses which ready-made cards to show; `CreateTournamentForm` wraps the server-rendered `/organise` page.
- Pass client components just what they need (an `id`, a `slug`, a name), not a whole API object.
- From a server component, pass a bound Server Action (`deleteThing.bind(null, id)`), never an event handler or an icon component. `ConfirmActionButton` and `CopyLinkButton` in `common/components/` cover the usual buttons.
- `features/auctions` predates these rules. Leave it as it is unless the user asks.

## State in the URL (always follow this)

- Each tab of a screen is its own page under a shared `layout.tsx`, not client state. `/tournaments/[tournamentSlug]/` has `matches`, `teams`, `points`, `leaderboard`, `sponsors`, `details` and `permissions`; `/teams/[teamSlug]/` has `members`, `invites`, `tournaments` and `settings`. One team in a tournament, `/tournament-teams/[tournamentSlug]/[entryId]/`, has `squad`, `invites`, `fixtures` and `settings`; `/tournament-teams` lists the ones the user plays for or runs. Tabs use `TabLink` from `common/components/`.
- `/tournaments` and `/tournaments/mine` share the layout in the `(hub)` route group, so it doesn't wrap a tournament's own pages.
- Filters are search params (`?status=live`, `?sport=cricket`), changed with `<Link>` and read in the page from `searchParams`. The helpers are in `features/tournaments/services/tournamentUrls.service.ts`.
- Everyone gets the same read-only `/tournaments/[tournamentSlug]/details`; its editors change it on `details/edit`.
- There is no view switch: a page shows its controls to those who may use them and is read-only for everyone else. Check with `getTournamentAccess`, `getTeamAccess` or `getEntryAccess`. Only the team admin manages a team or its tournament teams and sees their codes; a tournament team without an admin is managed by the tournament's editors. Tabs others can't use (Invites, Settings, Permissions) are hidden and redirect.

## Forms (always follow this)

- Use react-hook-form with `zodResolver` and a schema from the feature's `validators/`.
- Wrap **every** field in `<Controller>`, never `register`. Pass `error={fieldState.error?.message}` to the field from `common/components/form/`, which shows it with `FieldError`.
- Write a named `onSubmit(values)` and pass it as `<form noValidate onSubmit={form.handleSubmit(onSubmit)}>`.
- Field groups shared by a create and an edit form read `control` from `useFormContext`, inside a `<FormProvider>`.
- Skip react-hook-form for a form with a single field or checkbox. For a small form in between (about two fields), **ask the user first**.
- Fields used by several schemas are in `common/validators/fieldValidators.ts`.
- Schemas check the text people type; they don't transform it. A service turns the values into the request.
- Server Actions take the form's values, check them again with the same schema (`invalidForm`), call the backend with `callBackend` / `changeBackend` from `common/lib/serverAction.ts`, and return an `ActionResult`. In the form, run them with `useServerAction` and show field errors with `showServerErrors`.
- A select or enum field with no default is `undefined`, so render it with `value={field.value ?? ""}`.

## Design

All UI follows `DESIGN.md` (imported above). It comes from the Stitch project "Remix of Remix of Sports Tournament Management Platform" (Stitch MCP). Stitch (Material 3) colour tokens are the theme (`primary`, `on-primary`, `secondary-container`, `surface-container-*`…); shadcn variable names only reference them, the type and spacing scale, and the `@utility` classes (`page-container`, `type-*`, `card-surface`, `chip`, `badge-*`…) are in `app/globals.css`. Fonts (Alatsi, Instrument Sans, Source Code Pro) load via `next/font/google` in `app/layout.tsx`.

## Backend

- Spring Boot (Maven: `./mvnw spring-boot:run` from `../backend`), PostgreSQL `forcepulse` on localhost:5432.
- Served at `http://localhost:8080/v1/api` (`server.servlet.context-path=/v1/api`).
- Auth: Google sign-in on the frontend. The Google token goes to `POST /auth/login` in exchange for a backend JWT, which is then sent as a Bearer token. Other endpoints so far: `/auth/onboarding`, `/user/profile/personal-detail`, `/admin/sports-roles` (controllers under `controllers/{auth,users,admin}`).
