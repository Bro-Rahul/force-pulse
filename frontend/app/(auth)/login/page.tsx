import type { Metadata } from "next";
import Image from "next/image";
import { SignInCard } from "@/features/auth/components/SignInCard";
import { SiteHeader } from "@/common/components/layout/SiteHeader";
import { images } from "@/common/constants/images";

export const metadata: Metadata = {
  title: "Sign in · Force Pulse",
};

export default async function LoginPage() {
  return (
    <>
      <SiteHeader current="login" />
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-primary p-gutter-md sm:p-gutter-lg lg:p-page-margin">
        {/* Decorative stadium backdrop with a forest-green scrim */}
        <Image
          {...images.heroScreenImage}
          fill
          loading="eager"
          placeholder="blur"
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-primary/80" aria-hidden />
        <SignInCard />
      </main>
    </>
  );
}
