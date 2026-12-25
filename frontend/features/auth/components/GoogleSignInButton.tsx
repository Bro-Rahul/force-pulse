"use client"
import { Suspense, useState } from "react";
import toast from "react-hot-toast";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/common/lib/utils";
import { Button } from "@/common/components/ui/button";
import { signIn } from "next-auth/react";
import { ROUTES } from "@/common/constants/routes";
import { getAuthErrorMessage } from "@/features/auth/constants/authErrors";
import { SignInErrorToast } from "./SignInError";

type GoogleSignInButtonProps = React.ComponentProps<"button">;

/**
 * "Continue with Google" button. Errors show as toasts:
 * backend/OAuth errors come back as /login?error=<code> (see the signIn callback in options.ts);
 * failures before leaving the page (e.g. offline) are caught here.
 */
export function GoogleSignInButton({ className, disabled, ...props }: GoogleSignInButtonProps) {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      // On success the browser navigates to Google, so `pending` stays on.
      await signIn("google", { redirect: true, callbackUrl: ROUTES.home });
    } catch {
      toast.error(getAuthErrorMessage("NETWORK_ERROR"), { id: "auth-error-NETWORK_ERROR" });
    } finally {
      setPending(false)
    }
  };

  return (
    <>
      <Suspense fallback={null}>
        <SignInErrorToast />
      </Suspense>
      <Button
        className={cn(
          "inline-flex w-full items-center justify-center gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-lowest px-gutter-lg py-3.5 type-label text-on-surface shadow-card transition-state",
          "hover:border-primary hover:bg-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          "disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
        disabled={disabled || pending}
        aria-busy={pending}
        onClick={handleClick}
      >
        {pending ? (
          <LoaderCircle className="size-5 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden />
        ) : (
          <GoogleLogo />
        )}
        {pending ? "Redirecting to Google…" : "Continue with Google"}
      </Button>
    </>
  );
}

function GoogleLogo() {
  return (
    <svg className="size-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}
