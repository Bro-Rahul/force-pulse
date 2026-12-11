/** DTOs for the backend's `/auth` endpoints (`com.force.pulse.dto.auth`). */

export type UserRole = "ADMIN" | "PLAYER";

export type AuthProvider = "GOOGLE";

/** Body of `POST /auth/google`. */
export type GoogleLoginRequest = {
  /** Google ID token (JWT) issued to our OAuth client. */
  idToken: string;
};

/** Response of `POST /auth/google` and `GET /auth/me`. */
export type AuthResponse = {
  /** Backend JWT. Send it as `Authorization: Bearer <token>`. */
  token: string;
  tokenType: string;
  expiresIn: number;
  userId: number;
  email: string;
  username: string;
  avatarUrl: string | null;
  role: UserRole;
  authProvider: AuthProvider;
  newUser: boolean;
};
