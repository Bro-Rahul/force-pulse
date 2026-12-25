import { OnboardingRequestType } from "@/features/onboarding/types/OnboardingRequestType";
import { api } from "@/common/repository/api";

export const registerOnboarding = (payload: OnboardingRequestType, token: string) =>
    api.post<void>("/auth/onboarding", payload, { token });
