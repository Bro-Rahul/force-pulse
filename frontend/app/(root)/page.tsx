import { FeaturedEventsSection } from "@/components/home/FeaturedEventsSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { SportsSection } from "@/components/home/SportsSection";
export default async function HomePage() {

  return (
    <>
      <HeroSection />
      <SportsSection />
      <ServicesSection />
      <FeaturedEventsSection />
      <HowItWorksSection />
    </>
  );
}
