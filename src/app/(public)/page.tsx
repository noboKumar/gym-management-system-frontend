import { AboutSection } from "@/features/public/components/about-section";
import { ContactSection } from "@/features/public/components/contact-section";
import { FacilitiesSection } from "@/features/public/components/facilities-section";
import { HeroSection } from "@/features/public/components/hero-section";
import { PricingSection } from "@/features/public/components/pricing-section";
import { PublicFooter } from "@/features/public/components/public-footer";
import { PublicNavbar } from "@/features/public/components/public-navbar";
import { TestimonialsSection } from "@/features/public/components/testimonials-section";
import { TrainersSection } from "@/features/public/components/trainers-section";

export default function PublicHomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <PublicNavbar />
      <main>
        <HeroSection />
        <AboutSection />
        <FacilitiesSection />
        <TrainersSection />
        <PricingSection />
        <TestimonialsSection />
        <ContactSection />
      </main>
      <PublicFooter />
    </div>
  );
}
