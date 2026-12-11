import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInCard, SignInCardSkeleton } from "@/components/auth/sign-in-card";
import { SignInSection } from "@/components/auth/sign-in-section";
import { SiteHeader } from "@/components/common/ui/site-header";
import { AUTH_COPY } from "@/constants/auth";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = {
  title: AUTH_COPY.title,
};

export default function AuthPage({ searchParams }: PageProps<"/auth">) {
  return (
    <>
      <SiteHeader activeHref={ROUTES.auth} />
      <main className="flex-1 flex flex-col">
        <SignInSection>
          {/* The card reads the session and query string, so it renders at request time. */}
          <Suspense fallback={<SignInCardSkeleton />}>
            <SignInCard searchParams={searchParams} />
          </Suspense>
        </SignInSection>
      </main>
    </>
  );
}
