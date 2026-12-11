import Link from "next/link";
import { Icon } from "@/components/common/ui/icon";
import { SectionHeading } from "@/components/common/ui/section-heading";
import { SUPPORTED_SPORTS } from "@/constants/home";
import { ICONS } from "@/constants/icons";
import { cn } from "@/utils/cn";

export function SportsSection() {
  return (
    <section
      aria-labelledby="sports-title"
      className="bg-surface-variant border-b border-outline-variant py-12"
    >
      <div className="container-page">
        <SectionHeading
          id="sports-title"
          title="Supported sports"
          description="Tailored scoring, squad limits, and bracket templates for individual and team sports."
          className="mb-gutter-lg"
          action={
            <Link
              href={'#'}
              className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary rounded hover:underline focus-ring"
            >
              View active events
              <Icon name={ICONS.arrowForward} size={18} />
            </Link>
          }
        />

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          {SUPPORTED_SPORTS.map((sport) => {
            const featured = "featured" in sport && sport.featured;
            return (
              <li key={sport.name}>
                <Link
                  href={"#"}
                  className={cn(
                    "h-full flex flex-col gap-gutter-sm p-gutter-lg rounded-md border transition-colors duration-state-change ease-state-change focus-ring",
                    featured
                      ? "bg-primary-container text-on-primary-container border-primary hover:bg-primary"
                      : "bg-surface-container-lowest border-outline-variant shadow-sm hover:border-primary",
                  )}
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h3
                      className={cn(
                        "font-title text-title-lg",
                        featured ? "text-on-primary-container" : "text-on-surface",
                      )}
                    >
                      {sport.name}
                    </h3>
                    <span
                      className={cn(
                        "size-10 rounded flex items-center justify-center shrink-0",
                        featured
                          ? "bg-secondary-container text-on-secondary-container"
                          : "bg-primary text-secondary-container",
                      )}
                    >
                      <Icon name={sport.icon} size={22} />
                    </span>
                  </div>
                  <p
                    className={cn(
                      "font-body text-body-md",
                      featured ? "text-surface-variant" : "text-on-surface-variant",
                    )}
                  >
                    {sport.description}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
