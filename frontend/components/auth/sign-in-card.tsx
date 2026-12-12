import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { Icon } from "@/components/common/ui/icon";
import { LogoMark } from "@/components/common/ui/logo";
import { AUTH_COPY, AUTH_ERROR_FALLBACK, AUTH_ERROR_MESSAGES } from "@/constants/auth";
import { ICONS } from "@/constants/icons";
import { ROUTES } from "@/constants/routes";
import { safeRedirectPath } from "@/utils/safe-redirect";
import { GoogleSignInButton } from "./google-sign-in-button";
import { SignInCardShell } from "./sign-in-card-shell";
import { connection } from "next/server";


type SignInCardProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Google sign-in card. Sends signed-in users straight on to `callbackUrl`. */
export async function SignInCard({ searchParams }: SignInCardProps) {
  const params = await searchParams;
  const redirectTo = safeRedirectPath(first(params.callbackUrl), ROUTES.HOME);
  const errorCode = first(params.error);
  const errorMessage = errorCode ? (AUTH_ERROR_MESSAGES[errorCode] ?? AUTH_ERROR_FALLBACK) : null;
  await connection();

  const session = await getServerSession(authOptions);
  if (session?.accessToken) redirect(redirectTo);

  return (
    <SignInCardShell>
      <div className="flex flex-col items-center text-center gap-gutter-sm">
        <LogoMark size={56} />
        <h1 className="font-headline text-headline-lg-mobile text-on-surface">{AUTH_COPY.title}</h1>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {AUTH_COPY.description}
        </p>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="p-gutter-md rounded bg-error-container text-on-error-container flex items-start gap-gutter-sm font-label text-label-sm text-pretty"
        >
          <Icon name={ICONS.error} size={18} className="mt-0.5 shrink-0" />
          {errorMessage}
        </p>
      )}

      <div className="flex flex-col gap-gutter-md">
        <GoogleSignInButton callbackUrl={redirectTo} />

        <div className="p-gutter-md rounded bg-surface-container-low border border-outline-variant flex items-start gap-gutter-sm">
          <Icon name={ICONS.shieldLock} size={18} className="text-primary mt-0.5 shrink-0" />
          <p className="font-label text-label-sm text-on-surface-variant text-pretty">
            {AUTH_COPY.notice}
          </p>
        </div>
      </div>

      <p className="font-label text-label-sm text-on-surface-variant text-center text-pretty pt-gutter-md border-t border-outline-variant">
        {AUTH_COPY.legal}
      </p>
    </SignInCardShell>
  );
}

/** Placeholder shown while the card reads the request. */
export function SignInCardSkeleton() {
  return (
    <SignInCardShell aria-busy>
      <div className="flex flex-col items-center gap-gutter-sm">
        <div className="size-14 rounded-full bg-surface-container animate-pulse" />
        <div className="h-8 w-3/4 rounded bg-surface-container animate-pulse" />
        <div className="h-10 w-full rounded bg-surface-container-low animate-pulse" />
      </div>
      <div className="h-13 w-full rounded-md bg-surface-container animate-pulse" />
      <div className="h-16 w-full rounded bg-surface-container-low animate-pulse" />
    </SignInCardShell>
  );
}
