import "server-only";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import type { CustomerDetails } from "@/types/invoice";
import type { PublicUser, Role } from "@/types/order";
import { auth, isAdminEmail } from "./auth-config";
import { db, schema } from "./db";
import { HttpError } from "./errors";

export async function getProfile(userId: string): Promise<CustomerDetails | undefined> {
  const [p] = await db.select().from(schema.customerProfiles).where(eq(schema.customerProfiles.userId, userId)).limit(1);
  if (!p) return undefined;
  return {
    shopName: p.shopName,
    ownerName: p.ownerName,
    phone: p.phone,
    address: p.address,
    gstin: p.gstin,
    pan: p.pan,
    drugLicence: p.drugLicence,
    drugLicence2: p.drugLicence2,
    previousBalance: "",
  };
}

export async function saveProfile(userId: string, c: CustomerDetails): Promise<void> {
  const values = {
    shopName: c.shopName,
    ownerName: c.ownerName,
    phone: c.phone,
    address: c.address,
    gstin: c.gstin,
    pan: c.pan,
    drugLicence: c.drugLicence,
    drugLicence2: c.drugLicence2,
    updatedAt: new Date().toISOString(),
  };
  await db
    .insert(schema.customerProfiles)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: schema.customerProfiles.userId, set: values });
}

/** The signed-in user (role re-derived from ADMIN_EMAILS on every request), or null. */
export async function getCurrentUser(reqHeaders?: Headers): Promise<PublicUser | null> {
  const session = await auth.api.getSession({ headers: reqHeaders ?? (await headers()) });
  if (!session) return null;
  const u = session.user;
  const role: Role = isAdminEmail(u.email) ? "admin" : "customer";
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    image: u.image ?? null,
    role,
    profile: role === "customer" ? await getProfile(u.id) : undefined,
  };
}

/** Returns the signed-in user or throws 401 (and 403 when a role is required). */
export async function requireUser(role?: Role): Promise<{ user: PublicUser }> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Please sign in");
  if (role && user.role !== role) throw new HttpError(403, "Not allowed for this account");
  return { user };
}
