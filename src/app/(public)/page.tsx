import { AboutSection } from "@/features/public-website/components/about/about-section";
import { ContactSection } from "@/features/public-website/components/contact/contact-section";
import { FacilitiesSection } from "@/features/public-website/components/facilities/facilities-section";
import { PublicFooter } from "@/features/public-website/components/footer/public-footer";
import { GymGallery } from "@/features/public-website/components/gallery/GymGallery";
import { HeroCarousel } from "@/features/public-website/components/hero-carousel/hero-carousel";
import { LocationSection } from "@/features/public-website/components/location/location-section";
import { PublicNavbar } from "@/features/public-website/components/navbar/public-navbar";
import { PricingSection } from "@/features/public-website/components/pricing/pricing-section";
import { AnimatedStatsSection } from "@/features/public-website/components/statistics/animated-stats-section";
import { TestimonialsSection } from "@/features/public-website/components/testimonials/testimonials-section";
import { TrainersSection } from "@/features/public-website/components/trainers/trainers-section";

export default function PublicHomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <PublicNavbar />
      <main>
        <HeroCarousel />
        <AnimatedStatsSection />
        <AboutSection />
        <FacilitiesSection />
        <GymGallery />
        <TrainersSection />
        <PricingSection />
        <TestimonialsSection />
        <LocationSection />
        <ContactSection />
      </main>
      <PublicFooter />
    </div>
  );
}
