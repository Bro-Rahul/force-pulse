import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

type SectionHeadingProps = {
  title: string;
  description?: string;
  /** Right-aligned slot on md+ (a link, button or filter chips). */
  action?: ReactNode;
  /** id for the <h2>, so the section can use aria-labelledby. */
  id?: string;
  /** "inverse" for headings on dark green bands (bg-primary / bg-primary-container). */
  tone?: "default" | "inverse";
  className?: string;
};

/** Section title + description, with an optional action aligned to the bottom right. */
export function SectionHeading({
  title,
  description,
  action,
  id,
  tone = "default",
  className,
}: SectionHeadingProps) {
  const inverse = tone === "inverse";

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-end justify-between gap-gutter-md",
        className,
      )}
    >
      <div className="flex flex-col gap-gutter-xs max-w-2xl">
        <h2
          id={id}
          className={cn(
            "font-headline text-headline-lg-mobile lg:text-headline-lg text-balance",
            inverse ? "text-on-primary-container" : "text-on-surface",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "font-body text-body-md text-pretty",
              inverse ? "text-surface-variant" : "text-on-surface-variant",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
