import { POPULAR_MEDICINES } from "@/data/medicines";
import { MedicineCard } from "@/components/medicines/MedicineCard";
import { SectionHeading } from "./CategorySection";

export function FeaturedMedicines() {
  return (
    <section className="border-y border-line bg-white py-16 lg:py-20">
      <div className="container-page">
        <SectionHeading
          eyebrow="Frequently ordered"
          title="Popular with retailers"
          text="Fast-moving essentials, ready to add straight to your order."
          href="/medicines"
          linkLabel="View full catalogue"
        />
        <div className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {POPULAR_MEDICINES.slice(0, 8).map((m) => (
            <MedicineCard key={m.id} medicine={m} />
          ))}
        </div>
      </div>
    </section>
  );
}
