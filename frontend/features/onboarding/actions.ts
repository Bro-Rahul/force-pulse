"use server";

import { callBackend, SESSION_EXPIRED } from "@/common/lib/serverAction";
import { registerOnboarding } from "@/features/onboarding/repository/onboarding.repo";
import type { ActionResult } from "@/common/types/ActionTypes";
import type { OnboardingRequestType } from "@/features/onboarding/types/OnboardingRequestType";

/** Sends the three onboarding steps to POST /auth/onboarding with the signed-in user's backend JWT. */
export async function completeOnboarding(payload: OnboardingRequestType): Promise<ActionResult> {
  const result = await callBackend(
    (token) => registerOnboarding(payload, token),
    // The token was rejected (signed with an old secret, or the user no longer exists).
    ({ status }) => (status === 403 ? SESSION_EXPIRED : undefined),
  );
  if (result.ok) return { ok: true };
  if (result.code !== SESSION_EXPIRED.code) return result;
  return { ...result, message: "Your session has expired. Sign in again to finish onboarding; your answers are saved." };
}
