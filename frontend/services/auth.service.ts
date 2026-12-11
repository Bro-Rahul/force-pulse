import type { AuthResponse, GoogleLoginRequest } from "@/types/auth";
import { http } from "./http-client";

/** Exchange a Google ID token for a backend JWT. Creates the user on first sign-in. */
export const loginWithGoogle = (idToken: string) =>
  http.post<AuthResponse>("/auth/google", { idToken } satisfies GoogleLoginRequest, {
    cache: "no-store",
  });

/** The signed-in user, read with the backend JWT. */
export const getCurrentUser = (token: string) =>
  http.get<AuthResponse>("/auth/me", { token, cache: "no-store" });
