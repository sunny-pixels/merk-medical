import { getSession, toPublicUser } from "@/server/auth";
import { readDb } from "@/server/db";

export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ user: null });
  const user = (await readDb()).users.find((u) => u.id === session.uid);
  return Response.json({ user: user ? toPublicUser(user) : null });
}
