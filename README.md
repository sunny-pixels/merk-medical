# MERK Medical — Wholesale Ordering (Frontend Prototype)

B2B medicine ordering for pharmacies and retailers: **search medicines → add to cart → generate a professional wholesale bill**.

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · lucide-react · jsPDF

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Pages
- `/` — landing page: hero search, categories, frequently ordered, how it works, benefits
- `/medicines` — catalogue: autocomplete search, category/manufacturer/stock/price filters, sorting, grid & list views (state kept in the URL)
- `/cart` — order review, retailer details, live A4 invoice preview, PDF download, print

## Where things live
| Concern | File |
| --- | --- |
| Sample catalogue (illustrative) | `src/data/medicines.ts`, `src/data/categories.ts` |
| Billing maths (single source of truth) | `src/lib/calculations.ts` (`BILLING_CONFIG`, `calculateInvoice`) |
| localStorage helpers + stores | `src/lib/storage.ts`, `src/lib/stores.ts` |
| Cart state | `src/context/CartContext.tsx` |
| Search / ranking | `src/lib/search.ts` |
| PDF generation | `src/lib/pdf.ts` (loaded on demand) |
| Print stylesheet | `@media print` block in `src/app/globals.css` |

localStorage is read through `useSyncExternalStore` with an empty server snapshot, so there are no hydration mismatches.

> All product names, prices, stock, batch/expiry and GST values are illustrative demo data. The invoice is not a valid tax document.
