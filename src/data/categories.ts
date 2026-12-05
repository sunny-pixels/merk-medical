import type { Category, CategoryId } from "@/types/medicine";

export const CATEGORIES: Category[] = [
  { id: "pain-fever", name: "Pain & Fever", short: "Analgesics", description: "Paracetamol, NSAIDs and topical pain relief" },
  { id: "antibiotics", name: "Antibiotics", short: "Anti-infectives", description: "Macrolides, penicillins and combinations" },
  { id: "allergy-respiratory", name: "Allergy & Respiratory", short: "Cold, cough, asthma", description: "Antihistamines, cough syrups and inhalers" },
  { id: "gastro", name: "Gastro Care", short: "Acidity & digestion", description: "PPIs, antacids and anti-emetics" },
  { id: "diabetes-thyroid", name: "Diabetes & Thyroid", short: "Chronic care", description: "Metformin, combinations and thyroxine" },
  { id: "cardiac", name: "Cardiac Care", short: "BP & cholesterol", description: "Antihypertensives, statins and antiplatelets" },
  { id: "vitamins", name: "Vitamins & Supplements", short: "Nutrition", description: "Multivitamins, calcium and vitamin C" },
  { id: "hydration-first-aid", name: "Hydration & First Aid", short: "ORS & antiseptics", description: "Oral rehydration salts and wound care" },
  { id: "skin-care", name: "Skin Care", short: "Dermatology", description: "Antifungal and medicated topicals" },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>;

/** Pack illustration tint per category: [base, deep] */
export const CATEGORY_TINT: Record<CategoryId, { bg: string; base: string; deep: string }> = {
  "pain-fever": { bg: "#FDF1EC", base: "#F08A5D", deep: "#C2562A" },
  antibiotics: { bg: "#EEF2FB", base: "#5B7FD6", deep: "#2F4FA3" },
  "allergy-respiratory": { bg: "#EAF6FB", base: "#3FA7D6", deep: "#1C6F95" },
  gastro: { bg: "#F1F0FB", base: "#8A7BD8", deep: "#5847A8" },
  "diabetes-thyroid": { bg: "#EAF4F1", base: "#3E9E86", deep: "#21705C" },
  cardiac: { bg: "#FCEFF1", base: "#E06C7F", deep: "#A83A4E" },
  vitamins: { bg: "#FDF6E7", base: "#E9A93B", deep: "#A8711A" },
  "hydration-first-aid": { bg: "#E8F7F3", base: "#13A89E", deep: "#0B6E67" },
  "skin-care": { bg: "#F7EFF8", base: "#B57BC2", deep: "#7D4689" },
};
