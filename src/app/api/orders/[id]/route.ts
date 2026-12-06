import type { OrderPatch } from "@/types/order";
import { requireUser } from "@/server/auth";
import { applyPatch, needsInvoiceNumber } from "@/server/orders";
import { getOrder, invoiceStart, nextCounter, updateOrder } from "@/server/repo";
import { errorResponse, HttpError } from "@/server/errors";

export async function GET(_req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  try {
    const { id } = await ctx.params;
    const { user } = await requireUser();
    const order = await getOrder(id);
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
    if (!(await getOrder(id))) throw new HttpError(404, "Order not found");
    const order = await updateOrder(id, async (o, tx) => {
      if (user.role === "customer" && o.customerId !== user.id) throw new HttpError(404, "Order not found");
      // Bill numbers are allocated inside the same transaction, so a failed action never skips a number.
      const invoice = needsInvoiceNumber(o, user.role, patch) ? `S${await nextCounter(tx, "invoice", invoiceStart())}` : undefined;
      applyPatch(o, user.role, user.id, patch, invoice);
    });
    return Response.json({ order });
  } catch (err) {
    return errorResponse(err);
  }
}
