# DESIGN.md — Force Pulse design system

The one theme for the whole frontend. **Every agent and contributor must read this before writing UI.**

- **Source of truth:** `app/globals.css`. Tokens are Tailwind v4 `@theme` variables, and the reusable classes are `@utility` blocks.
- **Design origin:** the Google Stitch project "Sports Tournament Management Platform" (Stitch MCP, project id `14443159914606706648`). Screen exports there use prefixed names like `bg-light-primary`. **Translate them to the semantic names below** and drop the `light-`/`dark-` prefix.
- **Brand:** Force Pulse, a multi-sport tournament and live player auction platform. Tagline: "Feel the pulse of every match." The look is sporty and trustworthy: deep pitch green, trophy gold, maroon accents, and calm off-white surfaces.

## Rules

1. **Never hardcode colors, fonts, font sizes, radii or spacing.** Don't write `#00341D`, `bg-green-900`, `text-zinc-600`, `text-[22px]`, `font-['Alatsi']` or `p-[17px]`. Use a token utility. If a value is missing, add a token to `app/globals.css` and document it here.
2. **Use semantic color roles, not palette colors.** Pair each background with its `on-*` text color: `bg-primary text-on-primary`, `bg-secondary-container text-on-secondary-container`.
3. **Don't write `dark:` color variants.** Dark mode works by swapping the CSS variables under `.dark`, so `bg-surface` is already correct in both themes. Use `dark:` only for non-color tweaks, such as hiding an image.
4. **Reach for the component utilities first** (`btn`, `chip`, `card`, `badge`, `container-page`, `section`, `eyebrow`, `focus-ring`). Compose them with token utilities. Don't re-type long Stitch class lists.
5. **Icons come from `<Icon name="..." />`** (`components/common/ui/icon.tsx`, Material Symbols Outlined). Don't add another icon library.
6. **Join conditional classes with `cn()`** from `utils/cn.ts`. It also resolves Tailwind conflicts, so `cn("px-gutter-lg", className)` lets `className` win. Never import `cn` from the `cn` package directly (ESLint blocks it): the configured one knows our custom `text-*` and spacing tokens.
7. Every interactive element needs a visible focus style. The `btn` and `chip` utilities already include one. For anything else, add `focus-ring`.

## Color roles

These follow Material 3 naming. Each role works with any color utility: `bg-*`, `text-*`, `border-*`, `ring-*`, `fill-*`, `outline-*`, and opacity like `bg-primary/10`.

| Role | Light | Dark | Use for |
|---|---|---|---|
| `primary` / `on-primary` | `#00341D` / `#FFF` | `#96D4AB` / `#00391F` | Main CTAs, selected chips, links, key numbers |
| `primary-container` / `on-primary-container` | `#0A4D2E` / `#FFF` | same | Primary hover, hero bands, emphasis panels |
| `secondary` / `on-secondary` | `#7D5700` / `#FFF` | `#FABC47` / `#422C00` | Gold text accents |
| `secondary-container` / `on-secondary-container` | `#FDBF4A` / `#422C00` | `#BD870D` / `#2F1F00` | Auction/bid actions, sport tags, highlights |
| `tertiary` / `tertiary-container` (+ `on-*`) | `#501A1E` / `#6C3033` | `#FFB3B4` / `#6C3033` | Sparing maroon accents (e.g. LIVE, rivalry) |
| `error`, `error-container` (+ `on-*`) | `#BA1A1A` / `#FFDAD6` | `#FFB4AB` / `#93000A` | Errors, destructive actions |
| `success` / `on-success` | `#1B6E3A` / `#FFF` | — | Sold, approved, won |
| `warning` / `on-warning` | `#9D6F00` / `#070707` | — | Pending, unsold, low purse |
| `gold-accent` | `#D49B27` | — | Trophies, champion badges, decorative only |

**Surfaces, from lowest to highest elevation:** `surface-container-lowest` (white cards) → `surface-container-low` (hover, alt rows) → `surface-container` → `surface-container-high` → `surface-container-highest`. The page background is `surface` (`#F8FAF5`). Also available: `surface-dim`, `surface-bright`, `surface-variant`, `background`.

**Text and lines:** `on-surface` is the main text, and `on-surface-variant` is secondary text. Use `outline-variant` for default borders and dividers, and `outline` for stronger borders. For inverted sections (toasts, dark bands) use `inverse-surface`, `inverse-on-surface` and `inverse-primary`. Behind drawers and dialogs, use `bg-scrim/50` (`scrim` is `#000` in both themes).

## Typography

| Family utility | Font | Use |
|---|---|---|
| `font-display`, `font-headline` | Alatsi (400 only) | Hero and section headings |
| `font-title`, `font-body`, `font-label`, `font-sans` | Instrument Sans | Titles, body copy, buttons, labels |
| `font-mono` | Source Code Pro 600 | Scores, purses, bid amounts, stats (add `tabular-nums`) |

Each size utility sets its own font-size, line-height, letter-spacing and weight. Pair it with the family utility shown:

| Utility | Size / line | Weight | Pair with |
|---|---|---|---|
| `text-display-lg` (`text-display-lg-mobile` below `md`) | 52/58 (32/38) | 400 | `font-display` |
| `text-headline-lg` (`text-headline-lg-mobile` below `lg`) | 36/42 (26/32) | 400 | `font-headline` |
| `text-headline-md` | 24/30 | 400 | `font-headline` |
| `text-title-lg`, `text-title-md` | 20/28, 16/24 | 600 | `font-title` |
| `text-body-lg`, `text-body-md` (default) | 17/26, 15/22 | 400 | `font-body` |
| `text-label-lg`, `text-label-sm` | 14/20, 12/16 | 600 | `font-label` |
| `text-mono-md` | 14/20 | 600 | `font-mono` |

Responsive heading pattern: `font-display text-display-lg-mobile md:text-display-lg`.

## Spacing, layout, radius, motion

- **Spacing tokens** work with all padding, margin and gap utilities: `gutter-xs` 4px, `gutter-sm` 8px, `gutter-md` 16px, `gutter-lg` 24px, `gutter-xl` 32px, `section` 64px, `page-margin` 32px. Examples: `p-gutter-lg`, `gap-gutter-sm`, `py-section`. Tailwind's numeric scale (`py-2.5`, `mt-1`) is fine for fine-tuning inside components.
- **Layout:** wrap page content in `container-page`, which gives a 1280px max width plus 24px side margins (32px from `lg`). Add `section` for 64px vertical rhythm. Grids are `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, or a 12-column grid for heroes.
- **Radius:** `rounded-sm` 4px (small tags), `rounded` 8px (buttons, inputs), `rounded-md` 12px (cards), `rounded-lg` 16px (large panels, media), `rounded-xl` 24px (hero images), `rounded-full` (chips, badges, avatars).
- **Elevation:** prefer borders (`border-outline-variant`) and surface steps over shadows. `shadow-sm` is the most to use, on floating elements. The one exception is the home hero image frame, which uses `shadow-lg` as in the Stitch design.
- **Motion:** `transition-colors duration-state-change ease-state-change` (150ms ease-out) for hover and press. `duration-surface-enter ease-surface-enter` (240ms, emphasized) for panels and dialogs appearing.

## Component utilities (defined in `app/globals.css`)

| Class | What it is |
|---|---|
| `btn` + `btn-primary` | Filled green CTA ("Organise a tournament") |
| `btn` + `btn-secondary` | Gold filled button (bids, auction actions) |
| `btn` + `btn-outline` | Bordered white button with green text ("Browse tournaments") |
| `btn` + `btn-tertiary` | Text button ("Sign in", "View all") |
| `chip` | Filter chip. Its selected state comes from `aria-pressed="true"` / `aria-selected="true"`. |
| `badge` | Small status pill. Recolor it with roles, e.g. `badge bg-success text-on-success` |

Token utilities placed after these classes override them, e.g. `btn btn-primary py-3` or `card bg-surface-container-low`.

**Shared components** (`components/common/ui/`): `Icon`, `LogoMark`, `SiteHeader` (`activeHref` marks the current link), `SiteFooter`, `SectionHeading` (title, description, optional right-aligned `action`).
| `card` (+ `card-interactive`) | White bordered 12px card with 24px padding (+ green hover border) |
| `container-page`, `section` | Page column and section spacing |
| `eyebrow` | Small uppercase green kicker above headings |
| `focus-ring` | Standard 2px primary focus outline |

```tsx
import { Icon } from "@/components/common/ui/icon";
import { cn } from "@/utils/cn";

<section className="container-page section flex flex-col gap-gutter-lg">
  <p className="eyebrow">Featured tournaments</p>
  <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg">Live now</h2>
  <button className="btn btn-primary"><Icon name="gavel" size={20} />Start auction</button>
  <button className={cn("chip")} aria-pressed={active}>Cricket</button>
  <article className="card card-interactive">…</article>
</section>
```

## shadcn/ui

shadcn/ui is set up (`components.json`, style `base-nova` on Base UI). Its role names are aliased in `app/globals.css` to the Force Pulse tokens, so added components come out on-brand and follow `.dark` automatically:

| shadcn role | Force Pulse token |
|---|---|
| `background` / `foreground` | `background` / `on-surface` |
| `card`, `popover` (+ `-foreground`) | `surface-container-lowest` / `on-surface` |
| `primary` / `primary-foreground` | `primary` / `on-primary` |
| `secondary` / `secondary-foreground` | `secondary` / `on-secondary` (gold, not grey) |
| `muted` / `muted-foreground` | `surface-container` / `on-surface-variant` |
| `accent` / `accent-foreground` | `surface-container-low` / `on-surface` |
| `destructive` | `error` |
| `border`, `input` / `ring` | `outline-variant` / `primary` |
| `chart-1…5` | `primary-container`, `secondary-container`, `tertiary-container`, `success`, `outline` |

**Adding a component:** `npx shadcn add <name>` writes it to `components/common/ui/`. Then:

1. Change `import { cn } from "cn"` to `import { cn } from "@/utils/cn"` (`npm run lint` flags it).
2. Swap `lucide-react` icons for `<Icon name="..." />` (rule 5).
3. Remove `dark:` color variants (rule 3). The aliases already handle dark mode.
4. Fix radii. shadcn assumes a 10px scale, so map `rounded-lg` → `rounded` for controls and `rounded-xl` → `rounded-md` for cards and popovers.
5. Swap `text-sm`/`text-xs` for `text-label-lg`/`text-label-sm` (or `text-body-md`) where it matters.

`Button` (`components/common/ui/button.tsx`) is already converted. Its `default` size matches `btn`, `variant="secondary"` is the gold bid button, `outline` matches `btn-outline`, and `ghost` matches `btn-tertiary`. For plain links and static markup, the `btn` utilities are still fine.

## Dark mode

Dark mode turns on when `.dark` is on `<html>`. It is off by default, because the Stitch designs are light-first. To support it later, toggle the class (for example with a small client component plus a stored preference). No component changes are needed.

## Adding or changing tokens

1. Edit `app/globals.css`. Put new colors in `@theme` as `--color-<role>` for light, and add the dark value under `.dark`. Use the `--spacing-*`, `--radius-*`, `--text-*` and `--ease-*` namespaces for everything else.
2. If it's a `--text-*` or `--spacing-*` token, add its name to `utils/cn.ts` so `cn()` merges it correctly.
3. Update the tables in this file.
4. If the change comes from a Stitch update, re-pull the screen through the Stitch MCP and diff its `tailwind.config` against these tokens.
