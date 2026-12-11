import type { DefaultSession } from "next-auth";
import type { UserRole } from "@/types/auth";

/**
 * Extra fields NextAuth keeps for a signed-in user. They are set from the
 * backend's AuthResponse in `auth.ts`.
 */

declare module "next-auth" {
  interface Session {
    /** Backend JWT. Pass it to services as the `token` option. */
    accessToken: string;
    user: {
      id: string;
      role: UserRole;
      newUser: boolean;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    accessToken?: string;
    /** Unix time in ms when the backend JWT expires. */
    accessTokenExpiresAt?: number;
    userId?: string;
    role?: UserRole;
    newUser?: boolean;
  }
}
