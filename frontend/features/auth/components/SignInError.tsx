"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { getAuthErrorMessage } from "@/features/auth/constants/authErrors";

/**
 * Turns the `?error=` code NextAuth / our signIn callback redirected back with into a toast,
 * then removes it from the URL so a refresh doesn't show it again. Render inside <Suspense>.
 */
export function SignInErrorToast() {
  const code = useSearchParams().get("error");
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!code) return;
    // Fixed id: Strict Mode's double effect run won't stack two toasts.
    toast.error(getAuthErrorMessage(code), { id: `auth-error-${code}` });
    router.replace(pathname, { scroll: false });
  }, [code, pathname, router]);

  return null;
}
