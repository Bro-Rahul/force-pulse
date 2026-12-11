/** DTOs for the backend's `/auth` endpoints (`com.force.pulse.dto.auth`). */

export type UserRole = "ADMIN" | "PLAYER";

/** Body of `POST /auth/login` (`LoginRequest`). */
export type GoogleLoginRequest = {
  /** Google ID token (JWT) issued to our OAuth client. The backend verifies it. */
  googleIdToken: string;
};

/** Response of `POST /auth/login` (`LoginResponse`). */
export type AuthResponse = {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  /** False until the user has filled in their profile. */
  profileCreated: boolean;
  userRole: UserRole;
  /** Backend JWT. Send it as `Authorization: Bearer <token>`. */
  token: string;
};
