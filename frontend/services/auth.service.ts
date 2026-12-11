import type { AuthResponse, GoogleLoginRequest } from "@/types/auth";
import { http } from "./http-client";

/**
 * Send a Google ID token to the backend, which verifies it and returns its own
 * JWT. Creates the user on first sign-in.
 */
export const loginWithGoogle = (idToken: string) =>
  http.post<AuthResponse>(
    "/auth/login",
    { googleIdToken: idToken } satisfies GoogleLoginRequest,
    { cache: "no-store" },
  );
