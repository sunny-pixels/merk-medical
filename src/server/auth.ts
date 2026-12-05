import "server-only";
import { cookies } from "next/headers";
import type { PublicUser } from "@/types/order";
import { readDb } from "./db";
import { HttpError } from "./errors";
import type { DbUser } from "./seed";
import { SESSION_COOKIE, verifySession, type Session } from "./session";

export function toPublicUser(u: DbUser): PublicUser {
  return { id: u.id, email: u.email, role: u.role, name: u.name, profile: u.profile };
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/** Returns the signed-in user or throws 401 (and 403 when a role is required). */
export async function requireUser(role?: "admin" | "customer"): Promise<{ session: Session; user: DbUser }> {
  const session = await getSession();
  if (!session) throw new HttpError(401, "Please sign in");
  const db = await readDb();
  const user = db.users.find((u) => u.id === session.uid);
  if (!user) throw new HttpError(401, "Account not found");
  if (role && user.role !== role) throw new HttpError(403, "Not allowed for this account");
  return { session, user };
}
