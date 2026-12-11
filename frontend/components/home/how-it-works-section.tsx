import { Icon } from "@/components/common/ui/icon";
import { SectionHeading } from "@/components/common/ui/section-heading";
import { HOW_IT_WORKS_STEPS } from "@/constants/home";

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-title"
      className="bg-primary-container text-on-primary-container border-b border-primary py-12"
    >
      <div className="container-page flex flex-col gap-gutter-lg">
        <SectionHeading
          id="how-it-works-title"
          tone="inverse"
          title="How Force Pulse works"
          description="Launch your tournament or player auction in minutes."
          action={
            <button
              type="button"
              className="btn bg-secondary-container text-on-secondary-container hover:bg-gold-accent focus-visible:outline-secondary-container self-start md:self-auto"
            >
              Start organising free
            </button>
          }
        />

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <li
              key={step.title}
              className="h-full flex flex-col gap-gutter-sm p-gutter-lg rounded-md bg-primary border border-inverse-primary/30"
            >
              <Icon name={step.icon} className="text-secondary-container" />
              <h3 className="font-title text-title-md text-on-primary">{step.title}</h3>
              <p className="font-body text-body-md text-surface-variant text-balance">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
