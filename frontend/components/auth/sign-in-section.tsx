import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/common/ui/logo";
import { IMAGES } from "@/constants/images";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";

export function SignInSection({ children }: { children: ReactNode }) {
  return (
    <section className="relative flex-1 flex flex-col items-center justify-center p-gutter-lg lg:p-page-margin overflow-hidden">
      <Image
        src={IMAGES.heroSportsImage.image}
        alt={IMAGES.heroSportsImage.alt}
        aria-hidden
        fill
        sizes="100vw"
        preload
        className="object-cover"
      />
      <div className="absolute inset-0 bg-primary/80" aria-hidden />
      {/* The (auth) layout has no site header, so this is the way back home. */}
      <Link
        href={ROUTES.HOME}
        className="absolute top-gutter-lg left-gutter-lg lg:top-page-margin lg:left-page-margin z-10 flex items-center gap-gutter-sm rounded focus-ring"
      >
        <LogoMark />
        <span className="font-headline text-headline-md text-on-primary leading-none">{SITE.name}</span>
      </Link>
      {children}
    </section>
  );
}
