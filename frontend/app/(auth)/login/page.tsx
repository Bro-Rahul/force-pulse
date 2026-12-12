import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInCard, SignInCardSkeleton } from "@/components/auth/sign-in-card";
import { SignInSection } from "@/components/auth/sign-in-section";
import { AUTH_COPY } from "@/constants/auth";

export const metadata: Metadata = {
  title: AUTH_COPY.title,
};

export default function AuthPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex-1 flex flex-col">
      <SignInSection>
        <Suspense fallback={<SignInCardSkeleton />}>
          <SignInCard searchParams={searchParams} />
        </Suspense>
      </SignInSection>
    </main>
  );
}
