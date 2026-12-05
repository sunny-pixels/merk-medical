import { requireUser } from "@/server/auth";
import { readDb, writeDb } from "@/server/db";
import { createOrder } from "@/server/orders";
import { errorResponse } from "@/server/errors";

export async function GET() {
  try {
    const { user } = await requireUser();
    const db = await readDb();
    const orders = user.role === "admin" ? db.orders : db.orders.filter((o) => o.customerId === user.id);
    return Response.json({ orders, version: db.version });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const { user } = await requireUser("customer");
    const body = await req.json().catch(() => null);
    const order = await writeDb((db) => {
      const fresh = db.users.find((u) => u.id === user.id) ?? user;
      return createOrder(db, fresh, body);
    });
    return Response.json({ order }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
