import { Suspense } from "react";
import { FeaturedEventsSection } from "@/components/home/FeaturedEventsSection";
import { HeroSection } from "@/components/home/HeroSection";
import { LiveTournamentsSection } from "@/components/home/LiveTournamentsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { SportsSection } from "@/components/home/SportsSection";
export default async function HomePage() {

  return (
    <>
      <HeroSection />
      <SportsSection />
      <ServicesSection />
      <Suspense
        fallback={
          <FeaturedEventsSection tournaments={[]}>
            <p className="type-body text-on-surface-variant">Loading tournaments…</p>
          </FeaturedEventsSection>
        }
      >
        <LiveTournamentsSection />
      </Suspense>
      <HowItWorksSection />
    </>
  );
}
