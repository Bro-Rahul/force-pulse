"use client";

import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import toast from "react-hot-toast";
import type { ProfileActionResult } from "@/app/(root)/profile/actions";
import { ROUTES } from "@/constants/routes";

/**
 * Wraps a profile Server Function: toasts the outcome, signs out on an expired session,
 * and refreshes the route so the banner and cards show the saved values. Resolves to true on success.
 */
export function useSaveProfile() {
  const router = useRouter();

  return async (save: () => Promise<ProfileActionResult>, successMessage: string) => {
    const result = await save();
    if (!result.ok) {
      toast.error(result.message, { duration: 6000 });
      if (result.code === "SESSION_EXPIRED") await signOut({ callbackUrl: ROUTES.login });
      return false;
    }
    toast.success(successMessage);
    router.refresh();
    return true;
  };
}
