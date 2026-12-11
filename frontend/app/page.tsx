import { SiteFooter } from "@/components/common/ui/site-footer";
import { SiteHeader } from "@/components/common/ui/site-header";
import { FeaturedEventsSection } from "@/components/home/featured-events-section";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { ServicesSection } from "@/components/home/services-section";
import { SportsSection } from "@/components/home/sports-section";
import { ROUTES } from "@/constants/routes";

export default function HomePage() {
  return (
    <>
      <SiteHeader activeHref={ROUTES.home} />
      <main id="top" className="flex-1">
        <HeroSection />
        <SportsSection />
        <ServicesSection />
        <FeaturedEventsSection />
        <HowItWorksSection />
      </main>
      <SiteFooter />
    </>
  );
}
