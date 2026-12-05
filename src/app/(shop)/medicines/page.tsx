import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogueSkeleton, MedicineCatalogue } from "@/components/medicines/MedicineCatalogue";

export const metadata: Metadata = {
  title: "Medicine catalogue",
  description: "Search wholesale medicines by brand, generic name, composition or manufacturer.",
};

export default function MedicinesPage() {
  return (
    <Suspense fallback={<CatalogueSkeleton />}>
      <MedicineCatalogue />
    </Suspense>
  );
}
