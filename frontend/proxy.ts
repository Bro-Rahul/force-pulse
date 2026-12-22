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

/** `/teams/join/<token>`: the token of the invite being opened, if any. */
const inviteTokenIn = (pathname: string) => pathname.match(/^\/teams\/join\/([\w-]{1,64})$/)?.[1];

/** Remembers an opened invite while its visitor signs in and onboards. */
const INVITE_COOKIE = "team-invite";

/**
 * Route guard, run before every page render:
 * - signed out              → /login is open, /onboarding and /profile go to /login
 * - signed in, not onboarded → everything goes to /onboarding (including /login)
 * - signed in, onboarded     → /login and /onboarding go home
 * Someone who opens a team invite before they can join is sent back to it once they reach the home page.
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

  const invite = inviteTokenIn(pathname);
  const rememberInvite = (response: NextResponse) => {
    if (invite) response.cookies.set(INVITE_COOKIE, invite, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 });
    return response;
  };

  if (!user) {
    return rememberInvite(onOnboarding || isProfilePath(pathname) ? redirectTo(ROUTES.login) : NextResponse.next());
  }

  if (!user.profileCreated) {
    return rememberInvite(onOnboarding ? NextResponse.next() : redirectTo(ROUTES.onboarding.personalInfo));
  }

  const remembered = request.cookies.get(INVITE_COOKIE)?.value;
  if (pathname === ROUTES.home && remembered) {
    const joinPath = ROUTES.teams.join(remembered);
    if (inviteTokenIn(joinPath)) return redirectTo(joinPath);
  }
  const response = onOnboarding || onLogin ? redirectTo(ROUTES.home) : NextResponse.next();
  // Cleared on arrival, not on the redirect above, because a prefetch of the home page can trigger that.
  if (invite && remembered) response.cookies.delete(INVITE_COOKIE);
  return response;
}

export const config = {
  // Pages only: skip NextAuth/API routes, Next internals and files with an extension (images, fonts, favicon…).
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
