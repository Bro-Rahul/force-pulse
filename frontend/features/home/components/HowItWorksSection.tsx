import Link from "next/link";
import { buttonVariants } from "@/common/components/ui/button";
import { SectionHeading } from "./SectionHeading";
import { ROUTES } from "@/common/constants/routes";
import { cn } from "@/common/lib/utils";
import { STEPS } from "@/features/home/constants/home";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-primary bg-primary-container py-12 text-on-primary-container"
    >
      <div className="page-container flex flex-col gap-gutter-lg">
        <SectionHeading
          tone="dark"
          title="How Force Pulse works"
          description="Launch your tournament or player auction in minutes."
          action={
            <Link
              href={ROUTES.organise}
              className={cn(buttonVariants({ variant: "secondary" }), "self-start md:self-auto")}
            >
              Start organising free
            </Link>
          }
        />

        <ol className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ title, description, icon: Icon }, i) => (
            <li
              key={title}
              className="flex h-full flex-col gap-gutter-sm rounded-xl border border-inverse-primary/30 bg-primary p-gutter-lg"
            >
              <div className="flex items-center justify-between">
                <Icon className="size-6 text-secondary-container" aria-hidden />
                <span className="type-mono text-inverse-primary" aria-hidden>
                  0{i + 1}
                </span>
              </div>
              <h3 className="type-title-md text-on-primary">{title}</h3>
              <p className="type-body text-surface-variant">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
