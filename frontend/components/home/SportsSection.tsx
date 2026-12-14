import Link from "next/link";
import { SectionHeading } from "@/components/home/SectionHeading";
import { SPORTS } from "@/constants/home";
import { ArrowRight, CirclePlus } from "lucide-react";


export function SportsSection() {
  return (
    <section id="sports" className="scroll-mt-20 border-b border-outline-variant bg-surface-variant py-12">
      <div className="page-container flex flex-col gap-gutter-lg">
        <SectionHeading
          title="Supported sports"
          description="Tailored scoring, squad limits, and bracket templates for individual and team sports."
          action={
            <Link
              href={'#'}
              className="inline-flex items-center gap-gutter-xs self-start type-label text-primary hover:underline md:self-auto"
            >
              View active events
              <ArrowRight className="size-4.5" aria-hidden />
            </Link>
          }
        />

        <ul className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
          {SPORTS.map(({ name, description, icon: Icon }) => (
            <li key={name}>
              <Link
                href={"#"}
                className="card-interactive h-full bg-surface-container-lowest shadow-card"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="type-title-lg text-on-surface">{name}</h3>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-secondary-container">
                    <Icon className="size-5.5" aria-hidden />
                  </span>
                </div>
                <p className="type-body text-on-surface-variant">{description}</p>
              </Link>
            </li>
          ))}

          <li>
            <Link
              href={"#"}
              className="flex h-full flex-col gap-gutter-sm rounded-xl border border-primary bg-primary-container p-gutter-lg text-on-primary-container transition-state hover:bg-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <h3 className="type-title-lg">Pickleball &amp; more</h3>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container">
                  <CirclePlus className="size-5.5" aria-hidden />
                </span>
              </div>
              <p className="type-body text-surface-variant">
                Configure custom match formats, point rules, and squad sizes for any community sport.
              </p>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
