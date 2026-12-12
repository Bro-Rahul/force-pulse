import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/common/ui/icon";
import { HERO_STATS } from "@/constants/home";
import { ICONS } from "@/constants/icons";
import { IMAGES } from "@/constants/images";
import { ROUTES } from "@/constants/routes";
import { Button } from "../common/ui/button";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="bg-primary text-on-primary border-b border-primary-container"
    >
      <div className="container-page py-gutter-xl lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          <p className="badge self-start px-3 py-1 bg-primary-container text-secondary-container border border-inverse-primary/30">
            <Icon name={ICONS.bolt} size={16} />
            Multi-sport tournament &amp; auction platform
          </p>

          <h1
            id="hero-title"
            className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary text-balance"
          >
            Organise every sport tournament and live player auction in one place.
          </h1>

          <p className="font-body text-body-lg text-surface-variant text-pretty max-w-prose">
            Run cricket, football, badminton, kabaddi, and club leagues from registration to final
            whistle—with automated brackets, live scoring, and real-time player auctions.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <Button
              className="btn py-3 bg-secondary-container text-on-secondary-container hover:bg-gold-accent focus-visible:outline-secondary-container"
            >
              <Icon name={ICONS.trophy} size={18} />
              Organise a tournament
            </Button>
            <Link
              href={ROUTES.HOME}
              className="btn py-3 border border-inverse-primary/40 bg-primary-container text-on-primary hover:bg-surface-container-lowest hover:text-primary focus-visible:outline-on-primary"
            >
              Browse tournaments
            </Link>
          </div>

          <dl className="grid grid-cols-3 gap-gutter-md pt-gutter-md mt-gutter-xs border-t border-inverse-primary/25">
            {HERO_STATS.map((stat) => (
              <div key={stat.value} className="flex flex-col">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-headline text-headline-md text-secondary-container tabular-nums">
                  {stat.value}
                </dd>
                <dd className="font-body text-body-md text-surface-variant">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6">
          <figure className="relative rounded-lg overflow-hidden border-2 border-secondary-container/60 bg-primary-container shadow-lg">
            <Image
              src={IMAGES.heroSportsImage.image}
              alt={IMAGES.heroSportsImage.alt}
              width={100}
              height={100}
              sizes="(min-width: 1280px) 616px, (min-width: 1024px) 50vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="w-full h-90 lg:h-105 object-cover"
            />
            <figcaption className="p-gutter-md bg-primary-container text-on-primary-container flex items-center justify-between gap-gutter-md border-t border-inverse-primary/20">
              <div className="flex items-center gap-gutter-sm">
                <Icon name={ICONS.stadium} size={22} className="text-secondary-container" />
                <div>
                  <p className="font-title text-title-md text-on-primary-container">
                    Built for match day &amp; auction night
                  </p>
                  <p className="font-label text-label-sm text-surface-variant">
                    Fixtures, team purses, and live broadcast overlays
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-md tabular-nums shrink-0">
                LIVE READY
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
