import { connection } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { errorResponse } from "@/server/errors";

/** The signed-in user with role and shop profile (or null). */
export async function GET(req: Request) {
  await connection(); // per-request: never prerender
  try {
    return Response.json({ user: await getCurrentUser(req.headers) });
  } catch (err) {
    return errorResponse(err);
  }
}
