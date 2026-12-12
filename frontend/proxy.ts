import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/constants/routes";

/**
 * Onboarding gate. Runs before every page (see `config.matcher`).
 *
 * - Signed in, `profileCreated: false` → any page goes to onboarding step 1.
 * - Signed in, `profileCreated: true`  → onboarding pages go to home.
 * - Signed out → onboarding pages go to sign-in.
 *
 * `profileCreated` comes from the backend's Google login response and lives in
 * the NextAuth JWT (app/api/auth/[...nextauth]/options.ts).
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const signedIn = Boolean(token?.accessToken);
  const onOnboarding =
    pathname === ROUTES.ONBOARDING.ROOT || pathname.startsWith(`${ROUTES.ONBOARDING.ROOT}/`);

  if (!signedIn) {
    if (!onOnboarding) return NextResponse.next();
    const url = new URL(ROUTES.AUTH, request.url);
    url.searchParams.set("callbackUrl", ROUTES.ONBOARDING.PERSONAL_INFO);
    return NextResponse.redirect(url);
  }

  if (!token?.profileCreated && !onOnboarding) {
    return NextResponse.redirect(new URL(ROUTES.ONBOARDING.PERSONAL_INFO, request.url));
  }
  if (token?.profileCreated && onOnboarding) {
    return NextResponse.redirect(new URL(ROUTES.HOME, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Pages only: skip NextAuth's API routes, Next internals and files with an extension (images, favicon…).
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
