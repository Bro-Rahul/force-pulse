import Image from "next/image";
import Link from "next/link";
import { LandPlot, Trophy, Zap } from "lucide-react";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { cn } from "@/common/lib/utils";
import { HERO_STATS } from "@/features/home/constants/home";
import { images } from "@/common/constants/images";

export function HeroSection() {
  return (
    <section className="border-b border-primary-container bg-primary text-on-primary">
      <div className="page-container grid grid-cols-1 items-center gap-gutter-xl py-gutter-xl lg:grid-cols-12 lg:py-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-6">
          <span className="inline-flex items-center gap-gutter-xs self-start rounded-full border border-inverse-primary/30 bg-primary-container px-3 py-1 text-label-sm text-secondary-container">
            <Zap className="size-4" aria-hidden />
            Multi-sport tournament &amp; auction platform
          </span>

          <h1 className="type-display text-on-primary">
            Organise every sport tournament and live player auction in one place.
          </h1>

          <p className="max-w-prose type-body-lg text-surface-variant">
            Run cricket, football, badminton, kabaddi, and club leagues from registration to final
            whistle—with automated brackets, live scoring, and real-time player auctions.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <Link
              href={ROUTES.organise}
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
                "focus-visible:ring-secondary-container/50",
              )}
            >
              <Trophy data-icon="inline-start" aria-hidden />
              Organise a tournament
            </Link>
            <Link
              href={ROUTES.tournaments}
              className={cn(
                buttonVariants({ size: "lg" }),
                "border-inverse-primary/40 bg-primary-container text-on-primary hover:bg-surface-container-lowest hover:text-primary",
              )}
            >
              Browse tournaments
            </Link>
          </div>

          <dl className="mt-gutter-xs grid grid-cols-3 gap-gutter-md border-t border-inverse-primary/25 pt-gutter-md">
            {HERO_STATS.map((stat) => (
              <div key={stat.value} className="flex flex-col">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="type-headline-md tabular-nums text-secondary-container">{stat.value}</dd>
                <dd className="text-body-md text-surface-variant">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6">
          <figure className="relative overflow-hidden rounded-xl border-2 border-secondary-container/60 bg-primary-container shadow-lg">
            <Image
              {...images.heroScreenImage}
              placeholder="blur"
              sizes="(min-width: 1024px) 600px, 100vw"
              className="h-70 w-full object-cover sm:h-90 lg:h-105"
            />
            <figcaption className="flex items-center justify-between gap-gutter-md border-t border-inverse-primary/20 bg-primary-container p-gutter-md text-on-primary-container">
              <div className="flex items-center gap-gutter-sm">
                <LandPlot className="size-5.5 shrink-0 text-secondary-container" aria-hidden />
                <div>
                  <p className="type-title-md">Built for match day &amp; auction night</p>
                  <p className="text-label-sm text-surface-variant">
                    Fixtures, team purses, and live broadcast overlays
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-secondary-container px-3 py-1 type-mono text-on-secondary-container">
                LIVE READY
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
