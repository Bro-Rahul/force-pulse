import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { ROUTES } from "@/common/constants/routes";
import { isBackendTokenExpired } from "@/common/lib/auth/backendToken";

const ONBOARDING_PREFIX = "/onboarding";

const isOnboardingPath = (pathname: string) =>
  pathname === ONBOARDING_PREFIX || pathname.startsWith(`${ONBOARDING_PREFIX}/`);

const isLoginPath = (pathname: string) => pathname === ROUTES.login;

/** Need an account, with everything below them. */
const PRIVATE_PREFIXES = [ROUTES.profile.root, ROUTES.organise];

const isPrivatePath = (pathname: string) =>
  // Only the hub itself: an invite under /teams/join opens without an account.
  pathname === ROUTES.teams.root ||
  pathname === ROUTES.myTournaments ||
  // Only the list: anyone can open a team in it.
  pathname === ROUTES.tournamentTeams ||
  PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

/** The invite being opened, if any, as a path to come back to: `/teams/join/<token>`, or `/teams/join` or `/tournaments/join` with a `?code=`. */
function inviteIn({ pathname, searchParams }: URL) {
  const token = pathname.match(/^\/teams\/join\/([\w-]{1,64})$/)?.[1];
  if (token) return ROUTES.teams.join(token);
  const code = searchParams.get("code")?.trim();
  if (!code || !/^\w{1,64}$/.test(code)) return undefined;
  if (pathname === "/teams/join") return ROUTES.teams.joinWithCode(code);
  return pathname === "/tournaments/join" ? ROUTES.joinTournamentTeam(code) : undefined;
}

/** Remembers an opened invite while its visitor signs in and onboards. */
const INVITE_COOKIE = "team-invite";

/**
 * Route guard, run before every page render:
 * - signed out              → /login is open, /onboarding, /profile, /organise, /teams, /tournament-teams and /tournaments/mine go to /login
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

  const invite = inviteIn(request.nextUrl);
  const rememberInvite = (response: NextResponse) => {
    if (invite) response.cookies.set(INVITE_COOKIE, invite, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 });
    return response;
  };

  if (!user) {
    return rememberInvite(onOnboarding || isPrivatePath(pathname) ? redirectTo(ROUTES.login) : NextResponse.next());
  }

  if (!user.profileCreated) {
    return rememberInvite(onOnboarding ? NextResponse.next() : redirectTo(ROUTES.onboarding.personalInfo));
  }

  const remembered = request.cookies.get(INVITE_COOKIE)?.value;
  if (pathname === ROUTES.home && remembered) {
    // Checked again, since a visitor can change their own cookies.
    const joinPath = URL.canParse(remembered, request.url) && inviteIn(new URL(remembered, request.url));
    if (joinPath) return redirectTo(joinPath);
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
