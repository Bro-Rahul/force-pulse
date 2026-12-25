import { cn } from "@/common/lib/utils";

type SectionHeadingProps = {
  title: string;
  description: string;
  /** Right-aligned slot on md+ (link, CTA, filters). */
  action?: React.ReactNode;
  /** "dark" for sections on primary/primary-container backgrounds. */
  tone?: "light" | "dark";
  className?: string;
};

export function SectionHeading({ title, description, action, tone = "light", className }: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-col justify-between gap-gutter-md md:flex-row md:items-end", className)}>
      <div className="flex max-w-2xl flex-col gap-gutter-xs">
        <h2 className={cn("type-headline-lg", tone === "light" ? "text-on-surface" : "text-on-primary-container")}>
          {title}
        </h2>
        <p className={cn("type-body", tone === "light" ? "text-on-surface-variant" : "text-surface-variant")}>
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}
