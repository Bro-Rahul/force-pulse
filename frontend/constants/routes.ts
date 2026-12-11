/**
 * Every route in the app. Link to these instead of typing "/" or "/#tournaments".
 *
 * - Static pages are plain strings in ROUTES.
 * - Routes that take a value are functions, e.g. `homeSection("sports")`.
 *   Add a function like this for each dynamic route (`app/<route>/[param]/page.tsx`),
 *   and encode the value:
 *     tournament: (id: string) => `/tournaments/${encodeURIComponent(id)}`
 *
 * Keep this file in step with app/: add an entry when you add a page.
 */

export const ROUTES = {
  home: "/",
  /** Google sign-in page. Takes `?callbackUrl=/path` and `?error=<code>`. */
  auth: "/auth",
} as const;