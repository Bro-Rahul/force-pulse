"use client";

import { SessionProvider as NextAuthSessionProvider } from "next-auth/react";

/** Makes `useSession()` (and its `update()`) available to client components. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>;
}
