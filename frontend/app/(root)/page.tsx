import { Suspense } from "react";
import { FeaturedEventsSection } from "@/features/home/components/FeaturedEventsSection";
import { HeroSection } from "@/features/home/components/HeroSection";
import { LiveTournamentsSection } from "@/features/home/components/LiveTournamentsSection";
import { HowItWorksSection } from "@/features/home/components/HowItWorksSection";
import { ServicesSection } from "@/features/home/components/ServicesSection";
import { SportsSection } from "@/features/home/components/SportsSection";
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
