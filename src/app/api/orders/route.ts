import { connection } from "next/server";
import { requireUser } from "@/server/auth";
import { buildNewOrder } from "@/server/orders";
import { createOrder, listOrders } from "@/server/repo";
import { errorResponse, HttpError } from "@/server/errors";

export async function GET() {
  await connection(); // per-request: never prerender
  try {
    const { user } = await requireUser();
    const orders = await listOrders(user.role === "admin" ? undefined : user.id);
    return Response.json({ orders });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const { user } = await requireUser("customer");
    if (!user.profile) throw new HttpError(409, "Complete your shop details before placing an order");
    const { items, note } = buildNewOrder(await req.json().catch(() => null));
    const order = await createOrder(user.id, user.profile, items, note);
    return Response.json({ order }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
