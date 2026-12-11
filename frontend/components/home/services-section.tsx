import Image from "next/image";
import { Icon } from "@/components/common/ui/icon";
import { SectionHeading } from "@/components/common/ui/section-heading";
import { AUCTION_FEATURE_TAGS, SERVICES } from "@/constants/home";
import { IMAGES } from "@/constants/images";

export function ServicesSection() {
  return (
    <section
      aria-labelledby="services-title"
      className="bg-surface-container-low border-b border-outline-variant py-12"
    >
      <div className="container-page flex flex-col gap-gutter-lg">
        <SectionHeading
          id="services-title"
          title="Services built for tournament & auction day"
          description="Everything organizers need to launch registrations, run fair player auctions, and manage live brackets without spreadsheets."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Auction spotlight */}
          <article className="lg:col-span-5 flex flex-col justify-between rounded-md bg-primary-container text-on-primary-container border border-primary overflow-hidden shadow-sm">
            <Image
              src={IMAGES.auctionBigScreenImage.image}
              alt={IMAGES.auctionBigScreenImage.alt}
              width={100}
              height={100}
              sizes="(min-width: 1280px) 500px, (min-width: 1024px) 40vw, 100vw"
              className="w-full h-56 object-cover"
            />
            <div className="p-gutter-lg flex flex-col gap-gutter-md flex-1 justify-between">
              <div className="flex flex-col gap-gutter-sm">
                <span className="badge self-start bg-secondary-container text-on-secondary-container">
                  Live Player Auctions
                </span>
                <h3 className="font-headline text-headline-md text-on-primary-container">
                  Real-time bidding &amp; purse enforcement
                </h3>
                <p className="font-body text-body-md text-surface-variant text-pretty">
                  Run your franchise auction from a laptop while projecting live player cards,
                  remaining team purses, and squad counts onto the venue screen or YouTube stream.
                </p>
              </div>
              <ul className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                {AUCTION_FEATURE_TAGS.map((tag) => (
                  <li
                    key={tag}
                    className="px-2.5 py-1 rounded bg-primary text-on-primary border border-inverse-primary/30 font-label text-label-sm"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* Core services */}
          <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
            {SERVICES.map((service) => (
              <li key={service.title} className="card shadow-sm h-full flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <span className="size-11 rounded bg-primary text-secondary-container flex items-center justify-center shrink-0">
                    <Icon name={service.icon} size={22} />
                  </span>
                  <div>
                    <h3 className="font-title text-title-lg text-on-surface">{service.title}</h3>
                    <p className="font-label text-label-sm text-on-surface-variant">
                      {service.subtitle}
                    </p>
                  </div>
                </div>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {service.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
