import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { ROUTES } from "@/constants/routes";
import { isBackendTokenExpired } from "@/lib/backendToken";

const ONBOARDING_PREFIX = "/onboarding";

const isOnboardingPath = (pathname: string) =>
  pathname === ONBOARDING_PREFIX || pathname.startsWith(`${ONBOARDING_PREFIX}/`);

const isLoginPath = (pathname: string) => pathname === ROUTES.login;

const PROFILE_PREFIX = ROUTES.profile.root;

const isProfilePath = (pathname: string) =>
  pathname === PROFILE_PREFIX || pathname.startsWith(`${PROFILE_PREFIX}/`);

/**
 * Route guard, run before every page render:
 * - signed out              → /login is open, /onboarding and /profile go to /login
 * - signed in, not onboarded → everything goes to /onboarding (including /login)
 * - signed in, onboarded     → /login and /onboarding go home
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url));

  // Reads and verifies the NextAuth session cookie (needs NEXTAUTH_SECRET).
  const token = await getToken({ req: request });
  // A session whose backend JWT has expired can't call the API, so treat it as signed out (back to /login).
  const user = token?.user && !isBackendTokenExpired(token.user.token) ? token.user : undefined;
  const onOnboarding = isOnboardingPath(pathname);
  const onLogin = isLoginPath(pathname);

  if (!user) {
    return onOnboarding || isProfilePath(pathname) ? redirectTo(ROUTES.login) : NextResponse.next();
  }

  if (!user.profileCreated) {
    return onOnboarding ? NextResponse.next() : redirectTo(ROUTES.onboarding.personalInfo);
  }

  return onOnboarding || onLogin ? redirectTo(ROUTES.home) : NextResponse.next();
}

export const config = {
  // Pages only: skip NextAuth/API routes, Next internals and files with an extension (images, fonts, favicon…).
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
