import { FOOTER_SPORTS_LINE } from "@/constants/navigation";
import { SITE } from "@/constants/site";

/** Slim footer for the focused onboarding flow: copyright and sports line only. */
export function OnboardingFooter() {
  return (
    <footer className="bg-primary text-on-primary">
      <div className="container-page py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-xs sm:gap-gutter-sm text-center sm:text-left font-label text-label-sm text-surface-variant">
        <span>{`© ${SITE.copyrightYear} ${SITE.name} · ${SITE.tagline}`}</span>
        <span>{FOOTER_SPORTS_LINE}</span>
      </div>
    </footer>
  );
}
