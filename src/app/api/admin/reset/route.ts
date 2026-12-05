import { requireUser } from "@/server/auth";
import { resetDb } from "@/server/db";
import { errorResponse } from "@/server/errors";

export async function POST() {
  try {
    await requireUser("admin");
    await resetDb();
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
