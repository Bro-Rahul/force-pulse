import Image from "next/image";
import { Download, ListOrdered, Network, UserCheck, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/home/SectionHeading";
import auctionImage from "@/public/images/auction-screen.jpg";
import { AUCTION_FEATURES, SERVICES } from "@/constants/home";


export function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-20 border-b border-outline-variant bg-surface-container-low py-12">
      <div className="page-container flex flex-col gap-gutter-lg">
        <SectionHeading
          title="Services built for tournament & auction day"
          description="Everything organisers need to launch registrations, run fair player auctions, and manage live brackets without spreadsheets."
        />

        <div className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-12">
          <article className="flex flex-col overflow-hidden rounded-xl border border-primary bg-primary-container text-on-primary-container shadow-card lg:col-span-5">
            <Image
              src={auctionImage}
              alt="Live player auction room with a wide broadcast display showing team purses"
              placeholder="blur"
              sizes="(min-width: 1024px) 500px, 100vw"
              className="h-56 w-full object-cover"
            />
            <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="badge badge-gold self-start">Live player auctions</span>
                <h3 className="type-headline-md">Real-time bidding &amp; purse enforcement</h3>
                <p className="type-body text-surface-variant">
                  Run your franchise auction from a laptop while projecting live player cards, remaining
                  team purses, and squad counts onto the venue screen or YouTube stream.
                </p>
              </div>
              <ul className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                {AUCTION_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="rounded-sm border border-inverse-primary/30 bg-primary px-2.5 py-1 text-label-sm text-on-primary"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <div className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-2 lg:col-span-7">
            {SERVICES.map(({ title, subtitle, description, icon: Icon }) => (
              <article key={title} className="card-surface h-full">
                <header className="flex items-center gap-gutter-md">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-secondary-container">
                    <Icon className="size-5.5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="type-title-lg text-on-surface">{title}</h3>
                    <p className="text-label-sm text-on-surface-variant">{subtitle}</p>
                  </div>
                </header>
                <p className="type-body text-on-surface-variant">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
