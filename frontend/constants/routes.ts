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
  HOME: "/",
  AUTH: "/login",
  ONBOARDING: {
    ROOT: "/onboarding",
    PERSONAL_INFO: "/onboarding/personal-info",
    LOCATION_CONTACT: "/onboarding/location-contact",
    SPORTS_ROLES: "/onboarding/sports-roles",
  },
  PROFILE: {
    PERSONAL_DETAILS: "/profile/personal-details",
  }
} as const;