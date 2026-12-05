import { requireUser, toPublicUser } from "@/server/auth";
import { writeDb } from "@/server/db";
import { sanitizeProfile } from "@/server/orders";
import { errorResponse, HttpError } from "@/server/errors";

export async function PATCH(req: Request) {
  try {
    const { user } = await requireUser("customer");
    const body = await req.json().catch(() => null);
    const updated = await writeDb((db) => {
      const u = db.users.find((x) => x.id === user.id);
      if (!u || !u.profile) throw new HttpError(404, "Account not found");
      u.profile = sanitizeProfile(body, u.profile);
      if (!u.profile.shopName.trim()) throw new HttpError(400, "Shop name is required");
      u.name = u.profile.shopName;
      return u;
    });
    return Response.json({ user: toPublicUser(updated) });
  } catch (err) {
    return errorResponse(err);
  }
}
