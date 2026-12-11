import Image from "next/image";
import type { ReactNode } from "react";
import { IMAGES } from "@/constants/images";

/** Full-height stadium backdrop with a green wash, centring the sign-in card. */
export function SignInSection({ children }: { children: ReactNode }) {
  return (
    <section className="relative flex-1 flex flex-col items-center justify-center p-gutter-lg lg:p-page-margin overflow-hidden">
      <Image
        src={IMAGES.heroSportsImage.image}
        alt=""
        aria-hidden
        fill
        sizes="100vw"
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-primary/80" aria-hidden />
      {children}
    </section>
  );
}
