# MERK Medical — Wholesale Ordering (Frontend Prototype)

B2B medicine ordering for pharmacies and retailers: **search medicines → add to cart → generate a professional wholesale bill**.

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · lucide-react · jsPDF

## Setup

1. **Install**: `npm install`
2. **Database (Neon)**: create a free project at [neon.tech](https://neon.tech) → *Connect* → copy the **pooled** connection string.
3. **Google sign-in** (optional but recommended): [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → *Create credentials → OAuth client ID* → type **Web application** →
   - Authorised JavaScript origin: `http://localhost:3000`
   - Authorised redirect URI: `http://localhost:3000/api/auth/callback/google`
   (configure the OAuth consent screen first if asked; add yourself as a test user.)
4. **Environment**: copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `BETTER_AUTH_SECRET` (`npx @better-auth/cli secret`), Google ID/secret, `ADMIN_EMAILS` (your email) and `INVOICE_START` (next number in your bill book).
5. **Create tables**: `npm run db:migrate`
6. **Run**: `npm run dev` → http://localhost:3000 (or `npm run build && npm start`).

Sign up with an email listed in `ADMIN_EMAILS` to get the admin order desk; any other account is a customer and is asked for shop details before ordering. `npm run db:studio` opens a browser view of the tables.

## Order flow
`Placed → Confirmed → Billed → Dispatched → Delivered` (or `Cancelled`).
- Customers: browse, cart, **place order**, **My orders** with live tracking. Customers never generate bills.
- Admin: live dashboard, orders list, edit lines (rate, disc %, GST, qty, batch, expiry) and party details while *Placed*, confirm, **generate bill** (sequential `S####`), Merk bill preview / PDF / A4-landscape print, dispatch, deliver, cancel.

Data lives in **PostgreSQL (Neon)** via Drizzle ORM (`src/server/db/`, migrations in `drizzle/`). Login is **Better Auth** (Google + email/password, hashed passwords, 30-day sessions). After changing the schema run `npm run db:generate` then `npm run db:migrate`.

## Pages
- `/` — landing page: hero search, categories, frequently ordered, how it works, benefits
- `/medicines` — catalogue: autocomplete search, category/manufacturer/stock/price filters, sorting, grid & list views (state kept in the URL)
- `/cart` — review & place order
- `/login` — sign in / create account (Google or email)
- `/onboarding`, `/account/profile` — customer shop details (printed on bills)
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
| Database schema & client | `src/server/db/schema.ts`, `src/server/db/index.ts` |
| Auth config / current user | `src/server/auth-config.ts`, `src/server/auth.ts`, `src/lib/auth-client.ts` |
| Order rules / persistence | `src/server/orders.ts`, `src/server/repo.ts`, API in `src/app/api/*`, route guard in `src/proxy.ts` |
| Print stylesheet | `@media print` block in `src/app/globals.css` |

localStorage is read through `useSyncExternalStore` with an empty server snapshot, so there are no hydration mismatches.

> All product names, prices, stock, batch/expiry and GST values are illustrative demo data. The invoice is not a valid tax document.
