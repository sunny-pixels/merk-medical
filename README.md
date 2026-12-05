# MERK Medical — Wholesale Ordering (Frontend Prototype)

B2B medicine ordering for pharmacies and retailers: **search medicines → add to cart → generate a professional wholesale bill**.

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · lucide-react · jsPDF

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Demo logins
One-click cards on `/login`:

| Role | Email | Password |
| --- | --- | --- |
| Admin (Merk Medical order desk) | `admin@merk.demo` | `admin123` |
| Customer – City Care Pharmacy | `citycare@merk.demo` | `demo123` |
| Customer – Shree Sai Medical Store | `shreesai@merk.demo` | `demo123` |
| Customer – Apex Chemists | `apex@merk.demo` | `demo123` |

**Try the live flow:** open the admin dashboard in one window and the store (as a retailer) in another window or on a phone on the same Wi-Fi (`npm run build && npm start`, then open `http://<your-PC-IP>:3000`). Place an order → it appears on the admin dashboard within ~3 s → edit / confirm → generate bill → print → dispatch → deliver, while the customer's tracking page updates live.

## Order flow
`Placed → Confirmed → Billed → Dispatched → Delivered` (or `Cancelled`).
- Customers: browse, cart, **place order**, **My orders** with live tracking. Customers never generate bills.
- Admin: live dashboard, orders list, edit lines (rate, disc %, GST, qty, batch, expiry) and party details while *Placed*, confirm, **generate bill** (sequential `S####`), Merk bill preview / PDF / A4-landscape print, dispatch, deliver, cancel.

Orders are stored by a tiny built-in server (Next.js route handlers) in `.data/merk-db.json` (git-ignored, auto-seeded). "Reset demo data" on the admin dashboard restores the seed. For a hosted deployment swap `src/server/db.ts` for a real database.

## Pages
- `/` — landing page: hero search, categories, frequently ordered, how it works, benefits
- `/medicines` — catalogue: autocomplete search, category/manufacturer/stock/price filters, sorting, grid & list views (state kept in the URL)
- `/cart` — review & place order
- `/login` — demo sign-in
- `/account/orders`, `/account/orders/[id]` — customer order history & live tracking
- `/admin`, `/admin/orders`, `/admin/orders/[id]` — admin order desk, editing, billing

## Where things live
| Concern | File |
| --- | --- |
| Sample catalogue (illustrative) | `src/data/medicines.ts`, `src/data/categories.ts` |
| Billing maths (single source of truth) | `src/lib/calculations.ts` (`BILLING_CONFIG`, `calculateInvoice`) |
| localStorage helpers + stores | `src/lib/storage.ts`, `src/lib/stores.ts` |
| Cart state | `src/context/CartContext.tsx` |
| Search / ranking | `src/lib/search.ts` |
| PDF generation | `src/lib/pdf.ts` (loaded on demand) |
| Bill sheet (Merk format) | `src/components/billing/InvoiceDocument.tsx`, `src/lib/invoice.ts` |
| Server: db / auth / order rules | `src/server/*`, API in `src/app/api/*`, route guard in `src/proxy.ts` |
| Print stylesheet | `@media print` block in `src/app/globals.css` |

localStorage is read through `useSyncExternalStore` with an empty server snapshot, so there are no hydration mismatches.

> All product names, prices, stock, batch/expiry and GST values are illustrative demo data. The invoice is not a valid tax document.
