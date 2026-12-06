import { requireUser, saveProfile, getCurrentUser } from "@/server/auth";
import { sanitizeCustomer } from "@/server/orders";
import { validateCustomer } from "@/lib/validation";
import { EMPTY_CUSTOMER } from "@/lib/stores";
import { errorResponse, HttpError } from "@/server/errors";

/** Create or update the signed-in customer's shop details. */
export async function PATCH(req: Request) {
  try {
    const { user } = await requireUser("customer");
    const details = sanitizeCustomer(await req.json().catch(() => null), user.profile ?? EMPTY_CUSTOMER);
    const errors = validateCustomer({ ...details, previousBalance: "" });
    const first = Object.values(errors)[0];
    if (first) throw new HttpError(400, first);
    await saveProfile(user.id, details);
    return Response.json({ user: await getCurrentUser() });
  } catch (err) {
    return errorResponse(err);
  }
}
