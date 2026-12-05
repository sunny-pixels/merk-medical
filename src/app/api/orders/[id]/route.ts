import type { OrderPatch } from "@/types/order";
import { requireUser } from "@/server/auth";
import { readDb, writeDb } from "@/server/db";
import { applyPatch } from "@/server/orders";
import { errorResponse, HttpError } from "@/server/errors";

export async function GET(_req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  try {
    const { id } = await ctx.params;
    const { user } = await requireUser();
    const order = (await readDb()).orders.find((o) => o.id === id);
    if (!order || (user.role === "customer" && order.customerId !== user.id)) throw new HttpError(404, "Order not found");
    return Response.json({ order });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  try {
    const { id } = await ctx.params;
    const { user } = await requireUser();
    const patch = (await req.json().catch(() => ({}))) as OrderPatch;
    const order = await writeDb((db) => {
      const o = db.orders.find((x) => x.id === id);
      if (!o) throw new HttpError(404, "Order not found");
      return applyPatch(db, user.role, user.id, o, patch);
    });
    return Response.json({ order });
  } catch (err) {
    return errorResponse(err);
  }
}
