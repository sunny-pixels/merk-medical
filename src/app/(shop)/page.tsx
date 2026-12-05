import { Hero } from "@/components/home/Hero";
import { CategorySection } from "@/components/home/CategorySection";
import { FeaturedMedicines } from "@/components/home/FeaturedMedicines";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Benefits } from "@/components/home/Benefits";

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategorySection />
      <FeaturedMedicines />
      <HowItWorks />
      <Benefits />
    </>
  );
}
