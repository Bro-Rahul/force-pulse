"use server";

import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { ApiError } from "@/repository/apiErrors";
import { registerOnboarding } from "@/repository/onboarding/onboarding.repo";
import type { OnboardingRequestType } from "@/types/onboarding/OnboardingRequestType";

export type CompleteOnboardingResult =
    | { ok: true }
    | { ok: false; code: string; message: string; errors?: Record<string, string> };

const SESSION_EXPIRED: CompleteOnboardingResult = {
    ok: false,
    code: "SESSION_EXPIRED",
    message: "Your session has expired. Sign in again to finish onboarding; your answers are saved.",
};

/**
 * Sends the three onboarding steps to POST /auth/onboarding with the signed-in user's backend JWT.
 * Returns a result instead of throwing: errors thrown from a Server Function lose their message in production.
 */
export async function completeOnboarding(payload: OnboardingRequestType): Promise<CompleteOnboardingResult> {
    const session = await getServerSession(options);
    const token = session?.user?.token;
    if (!token || isBackendTokenExpired(token)) return SESSION_EXPIRED;

    try {
        await registerOnboarding(payload, token);
        return { ok: true };
    } catch (err) {
        if (err instanceof ApiError) {
            // 401 from the backend: token rejected (expired, signed with an old secret, or the user no longer exists).
            if (err.status === 401 || err.status === 403) return SESSION_EXPIRED;
            return { ok: false, code: err.code, message: err.message, errors: err.fieldErrors };
        }
        return { ok: false, code: "UNKNOWN", message: "Something went wrong. Please try again." };
    }
}
