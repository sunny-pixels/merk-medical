import type { Order, OrderItem, OrderStatus } from "@/types/order";
import type { CustomerDetails } from "@/types/invoice";
import { MEDICINE_MAP } from "@/data/medicines";
import { DEMO_ACCOUNTS } from "@/data/demo-accounts";

export interface DbUser {
  id: string;
  email: string;
  /** Demo accounts only — plain text by design so they can be shown on the login page. */
  password: string;
  role: "admin" | "customer";
  name: string;
  profile?: CustomerDetails;
}

export interface Db {
  version: number;
  counters: { order: number; invoice: number };
  users: DbUser[];
  orders: Order[];
}



const PROFILES: Record<string, CustomerDetails> = {
  citycare: {
    shopName: "City Care Pharmacy",
    ownerName: "Rakesh Patel",
    phone: "9876500011",
    address: "Shop 4, Shanti Complex, Station Road\nManinagar, Ahmedabad-380008",
    gstin: "24AAFCC1234D1Z5",
    pan: "AAFCC1234D",
    drugLicence: "20B GJ-AHD-10231",
    drugLicence2: "21B GJ-AHD-10232",
    previousBalance: "",
  },
  shreesai: {
    shopName: "Shree Sai Medical Store",
    ownerName: "Mahesh Shah",
    phone: "9876500022",
    address: "Super Bazar, Opp Bus Stand\nKalol, Gandhinagar-382721",
    gstin: "24ABSPS5678K1Z2",
    pan: "ABSPS5678K",
    drugLicence: "20B GJ-GNR-20411",
    drugLicence2: "21B GJ-GNR-20412",
    previousBalance: "",
  },
  apex: {
    shopName: "Apex Chemists",
    ownerName: "Nirav Desai",
    phone: "9876500033",
    address: "12, Galaxy Plaza, Naroda Road\nNaroda, Ahmedabad-382330",
    gstin: "24AAKFA9012L1Z8",
    pan: "AAKFA9012L",
    drugLicence: "20B GJ-AHD-30871",
    drugLicence2: "21B GJ-AHD-30872",
    previousBalance: "",
  },
};

function item(id: string, qty: number): OrderItem {
  const m = MEDICINE_MAP[id];
  return {
    medicineId: id,
    qty,
    mrp: m.mrp,
    rate: m.rate,
    discountPct: m.tradeDiscount,
    gstRate: m.gstRate,
    batch: m.batch,
    expiry: m.expiry,
    originalRate: m.rate,
    originalQty: qty,
  };
}

const ago = (now: number, minutes: number) => new Date(now - minutes * 60_000).toISOString();

export function createSeed(now = Date.now()): Db {
  const users: DbUser[] = DEMO_ACCOUNTS.map((a) => {
    const key = a.email.split("@")[0];
    return {
      id: a.role === "admin" ? "u_admin" : `u_${key}`,
      email: a.email,
      password: a.password,
      role: a.role,
      name: a.name,
      profile: a.role === "customer" ? PROFILES[key] : undefined,
    };
  });

  const mk = (
    n: number,
    customerKey: string,
    items: OrderItem[],
    status: OrderStatus,
    placedMinAgo: number,
    steps: { status: OrderStatus; min: number }[],
    invoice?: string,
  ): Order => ({
    id: `o_seed_${n}`,
    number: `ORD-${n}`,
    customerId: `u_${customerKey}`,
    customer: PROFILES[customerKey],
    items,
    note: "",
    status,
    history: [
      { status: "placed", at: ago(now, placedMinAgo), by: "customer" },
      ...steps.map((s) => ({ status: s.status, at: ago(now, s.min), by: "admin" as const })),
    ],
    invoice: invoice ? { number: invoice, createdAt: ago(now, steps.find((s) => s.status === "billed")!.min) } : undefined,
    createdAt: ago(now, placedMinAgo),
    updatedAt: ago(now, steps.at(-1)?.min ?? placedMinAgo),
  });

  const orders: Order[] = [
    mk(1003, "apex", [item("dolo-650", 50), item("pan-40", 20), item("electral-ors", 100), item("cetzine-10", 30)], "placed", 12, []),
    mk(1002, "shreesai", [item("glycomet-500", 40), item("telma-40", 15), item("amlong-5", 20)], "confirmed", 95, [{ status: "confirmed", min: 70 }]),
    mk(
      1001,
      "citycare",
      [item("azithral-500", 10), item("montair-lc", 12), item("combiflam", 25), item("shelcal-500", 10), item("limcee-500", 30)],
      "dispatched",
      60 * 26,
      [
        { status: "confirmed", min: 60 * 25 },
        { status: "billed", min: 60 * 24 },
        { status: "dispatched", min: 60 * 20 },
      ],
      "S1204",
    ),
  ];

  return { version: 1, counters: { order: 1003, invoice: 1204 }, users, orders };
}
