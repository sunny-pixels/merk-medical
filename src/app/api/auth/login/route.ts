import { cookies } from "next/headers";
import { readDb } from "@/server/db";
import { toPublicUser } from "@/server/auth";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from "@/server/session";
import { errorResponse, HttpError } from "@/server/errors";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
    const email = String(body.email ?? "").trim().toLowerCase();
    const db = await readDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || user.password !== String(body.password ?? "")) throw new HttpError(401, "Incorrect email or password");
    const store = await cookies();
    store.set(SESSION_COOKIE, await signSession({ uid: user.id, role: user.role }), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
      // Secure only over HTTPS, so phones on the same Wi-Fi (plain http://192.168.x.x) can still sign in.
      secure: new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https",
    });
    return Response.json({ user: toPublicUser(user) });
  } catch (err) {
    return errorResponse(err);
  }
}
