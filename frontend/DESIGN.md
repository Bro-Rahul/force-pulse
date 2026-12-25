# DESIGN.md — Force Pulse

Source of truth: Google Stitch project **"Remix of Remix of Sports Tournament Management Platform"** (`projects/5038833831282801782`), design system **"Force Pulse — Design System"**. Fetch screens with the Stitch MCP (`list_screens` / `get_screen`) and translate them using the rules below. Tokens and utilities are implemented in `app/globals.css`.
## Identity

Force Pulse is a multi-sport tournament and live player auction platform for league organisers, club directors, teams and players (cricket, football, badminton, kabaddi, volleyball…). The look is **Modern Athletic**: deep stadium-turf green and championship gold on crisp, turf-tinted light surfaces. It should feel confident, structured and immediate, with broadcast-ready energy and clean admin clarity.

## Voice

- Energetic, clear, practical. Plain, direct language with no buzzwords.
- Sentence case for headings, buttons and nav. Title case only for proper tournament/league names.
- Terms: **tournament** (competition), **auction** (player bidding), **team purse** (budget), **organise** / **register** (primary actions). Use British "organise".
- Labels start with a verb: `Organise a tournament`, `Browse tournaments`, `Join live auction`, `Sign in`.
- Scores, team counts, dates and money always use tabular figures (`tabular-nums` / `type-mono`).

## Colour

Never hardcode hex values or use Tailwind palette colours (`green-700`, `gray-100`…). Use the Stitch tokens. The class name is the Stitch token name, so `bg-<token>` / `text-<token>` / `border-<token>`. Every token has a dark value under `.dark`. Always pair a fill with its `on-*` partner.

| Stitch token | Light | Use |
|---|---|---|
| `primary` / `on-primary` | `#00341D` | Forest green: main CTAs, active nav, brand surfaces |
| `primary-container` / `on-primary-container` | `#0A4D2E` | Hover for primary, hero bands |
| `secondary` / `on-secondary` | `#7D5700` | Gold text and icons, gold outlines |
| `secondary-container` / `on-secondary-container` | `#FDBF4A` | Championship gold: featured/auction highlights, gold CTA |
| `gold-accent` | `#D49B27` | Hover for gold fills |
| `tertiary` / `tertiary-container` (+ `on-*`) | `#501A1E` | Maroon: rare contrast accent |
| `success`, `warning`, `error`, `error-container` (+ `on-*`) | `#1B6E3A` / `#9D6F00` / `#BA1A1A` | Status |
| `surface` / `on-surface` | `#F8FAF5` / `#191C1A` | Page background and main text (body default) |
| `on-surface-variant` | `#404942` | Secondary text, meta, captions |
| `outline-variant` / `outline` | `#C0C9C0` / `#707971` | Hairlines / stronger borders |
| `inverse-surface`, `inverse-on-surface`, `inverse-primary` | | Toasts, dark bands on a light page |

**Surface layering**: separate areas with tone, not heavy borders. From lowest to highest: `bg-surface` (page) → `bg-surface-container-low` (bands, inactive cards) → `bg-surface-container-lowest` (white cards, inputs). Use `surface-container` / `-high` / `-highest` for wells and pressed states, and `bg-surface-variant` for icon tiles and sport badges.

**shadcn variables**: `--foreground`, `--card`, `--muted`, `--accent`, `--border`, `--ring`, `--destructive` and so on exist only so `common/components/ui` works. They are defined as references to the Stitch tokens in `globals.css`. Don't add new colours there, and prefer the Stitch names in our own code.

**Converting Stitch HTML**: exported screens use `light-*` class names. Drop the prefix: `bg-light-primary` → `bg-primary`, `text-light-on-surface-variant` → `text-on-surface-variant`, `bg-light-secondary-container` → `bg-secondary-container`.

## Typography

| Font | Use | Class |
|---|---|---|
| **Alatsi** | Display and section headlines | `font-display` / `font-heading` |
| **Instrument Sans** | UI and body (default) | `font-body` / `font-sans` |
| **Source Code Pro** | Scores, purses, bids, increments | `font-mono` |

The scale is set as Tailwind `text-*` tokens (size, line-height, tracking and weight together). The `type-*` utilities add the family and responsive steps:

| Utility | Spec |
|---|---|
| `type-display` | Alatsi 32/38 → 52/58 from `md` |
| `type-headline-lg` | Alatsi 26/32 → 36/42 from `md` |
| `type-headline-md` | Alatsi 24/30 |
| `type-title-lg` / `type-title-md` | Instrument Sans 600, 20/28 / 16/24 |
| `type-body-lg` / `type-body` | Instrument Sans 400, 17/26 / 15/22 (body default) |
| `type-label` | Instrument Sans 600, 14/20 (buttons, chips) |
| `type-eyebrow` | 12/16 600, uppercase, wide tracking, muted |
| `type-mono` | Source Code Pro 600, 14/20, tabular |

Alatsi has a single weight (400). Never apply `font-bold` to it.

## Layout and spacing

- Page column: `page-container` (max 1280px, centred, 16px side margins on mobile and 32px from `md`).
- Section rhythm: `section-y` (32px mobile, 64px desktop).
- Spacing scale is 4/8px: `gutter-xs` 4, `gutter-sm` 8, `gutter-md` 16, `gutter-lg` 24, `gutter-xl` 32, `section` 64, `page-margin` 32. Works with any spacing utility: `p-gutter-lg`, `gap-gutter-md`, `mt-section`.
- Desktop uses a 12-column grid. Nav is a single-row top bar. Sections alternate between open editorial grids and structured card rows.

## Shape

| Element | Radius | Class |
|---|---|---|
| Buttons, inputs, selects | 8px | `rounded-lg` (shadcn default) |
| Cards, panels | 12px | `rounded-xl` |
| Large media / hero blocks | 16–24px | `rounded-2xl` / `rounded-3xl` |
| Chips, status badges, avatar/icon buttons | pill | `rounded-full` |
| Small tags | 4px | `rounded-sm` |

## Elevation and motion

- Depth comes from tonal layering plus 1px `outline-variant` hairlines. Shadows are soft and forest-tinted: `shadow-card` at rest and `shadow-card-hover` on hover for interactive cards. Never use heavy drop shadows.
- State changes: `transition-state` (150ms ease-out; colour, opacity, transform and shadow only). Entering surfaces: 240ms `ease-surface-enter`.
- Nothing loops or animates purely for decoration. Respect `motion-reduce`.

## Components

Use shadcn/ui components from `common/components/ui/` (themed through the CSS variables). Add new ones with `npx shadcn add <name>`. Stitch component → implementation:

| Stitch | Use |
|---|---|
| `button-primary` ("Organise tournament") | `<Button>` (default variant: `bg-primary-container`, the lighter green, going to `bg-primary` on hover. Chosen over Stitch's darker `primary`, which reads almost black) |
| `button-secondary` (outlined, white) | `<Button variant="outline">` |
| `button-tertiary` (text, "Sign in") | `<Button variant="ghost">` |
| `button-with-icon` (gold, "Create tournament") | `<Button variant="secondary">` + icon (themed to `secondary-container`) |
| `button-icon` (round, outlined) | `<Button variant="outline" size="icon" className="rounded-full">` |
| `card-elevated` | `card-surface` utility |
| `card-action` (badges, title, meta, footer with mono purse + CTA) | `card-surface`, with the footer separated by `border-t border-outline-variant pt-gutter-sm` |
| `card-interactive` | `card-interactive` utility on an `<a>` / `<Link>` |
| `chip-action`, `chip-filter-selected` | `chip` utility on a `<button>`, with `aria-pressed="true"` when selected |
| `chip-input` (removable, e.g. city) | `badge badge-sport` + a small ghost close button |
| Status badges ("Registration open", sport) | `badge badge-gold`, `badge badge-sport`, `badge badge-success`, `badge badge-error` |
| `typography-*` | `type-display`, `type-body`, `type-eyebrow` |

### Icons

Stitch exports use Material Symbols. This project uses **lucide-react**, so map them by meaning: `menu` → `Menu`, `emoji_events` → `Trophy`, `account_tree` → `Network`, `close` → `X`, `sports_cricket` / `sports_soccer` / `sports_tennis` → the nearest lucide icon (`Volleyball`, `Trophy`, …). Size 16–22px and `aria-hidden` when decorative. Icon-only buttons need an `aria-label`.

## Screens in Stitch

Home, Tournament setup (Single Form, the `/organise` page), Sign in, Onboarding (Personal info, Location & contact, Sports & roles), Player profile, Personal details, Sports roles, Auction history. Desktop frames are 1280px wide. Build every screen responsive down to 360px.

## Accessibility

Meet WCAG AA contrast with the token pairs above (always pair `X` with `on-X`). Visible focus rings (`focus-visible:outline-2 outline-primary`, or shadcn's ring). Use real `<button>` / `<a>` elements, keyboard reachable, with `aria-pressed` for toggle chips.
