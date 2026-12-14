import { OnboardingRequestType } from "@/types/onboarding/OnboardingRequestType";
import { api } from "../api";

export const registerOnboarding = (payload: OnboardingRequestType, token: string) =>
    api.post<void>("/auth/onboarding", payload, { token });
