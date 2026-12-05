import type { Medicine } from "@/types/medicine";
import { CATEGORY_MAP } from "@/data/categories";

export type MatchField = "name" | "generic" | "composition" | "manufacturer" | "category";

export interface SearchHit {
  medicine: Medicine;
  score: number;
  field: MatchField;
}

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9.+%/ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Lightweight relevance search across brand, generic, composition, manufacturer
 * and category. Every token must match somewhere; earlier/stronger matches score higher.
 */
export function searchMedicines(list: Medicine[], query: string): SearchHit[] {
  const q = normalize(query);
  if (!q) return list.map((m) => ({ medicine: m, score: 0, field: "name" as const }));
  const tokens = q.split(" ");

  const hits: SearchHit[] = [];
  for (const m of list) {
    const fields: [MatchField, string, number][] = [
      ["name", normalize(m.name), 10],
      ["generic", normalize(m.genericName), 6],
      ["composition", normalize(m.composition), 4],
      ["manufacturer", normalize(m.manufacturer), 3],
      ["category", normalize(CATEGORY_MAP[m.category].name), 1],
    ];
    let score = 0;
    let best: { field: MatchField; weight: number } | null = null;
    let allMatched = true;

    for (const t of tokens) {
      let tokenScore = 0;
      for (const [field, text, weight] of fields) {
        const idx = text.indexOf(t);
        if (idx === -1) continue;
        const wordStart = idx === 0 || text[idx - 1] === " ";
        const s = weight * (idx === 0 ? 3 : wordStart ? 2 : 1);
        if (s > tokenScore) tokenScore = s;
        if (!best || weight > best.weight) best = { field, weight };
      }
      if (tokenScore === 0) {
        allMatched = false;
        break;
      }
      score += tokenScore;
    }
    if (!allMatched || !best) continue;
    if (normalize(m.name) === q) score += 50;
    hits.push({ medicine: m, score, field: best.field });
  }
  return hits.sort((a, b) => b.score - a.score || a.medicine.name.localeCompare(b.medicine.name));
}

/** Split text into [before, match, after] segments for highlighting. */
export function highlightParts(text: string, query: string): { text: string; match: boolean }[] {
  const tokens = normalize(query).split(" ").filter((t) => t.length > 0);
  if (!tokens.length) return [{ text, match: false }];
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${escaped.join("|")})`, "gi");
  return text
    .split(re)
    .filter(Boolean)
    .map((part) => ({ text: part, match: tokens.includes(part.toLowerCase()) }));
}
