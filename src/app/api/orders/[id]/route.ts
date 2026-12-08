import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const VALID_STATUSES = [
  "ORDER_RECEIVED",
  "ORDER_CONFIRMED",
  "PREPARING",
  "READY_FOR_DISPATCH",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if ("status" in body) {
      const nextStatus = String(body.status).toUpperCase();
      if (!VALID_STATUSES.includes(nextStatus)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      data.status = nextStatus;
    }

    if ("paymentStatus" in body) {
      data.paymentStatus = String(body.paymentStatus).toUpperCase();
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...data,
        ...(data.status
          ? {
              statusLogs: {
                create: {
                  status: String(data.status),
                  note: String(body.note || `Updated by ${session.name}`),
                  updatedBy: session.email,
                },
              },
            }
          : {}),
      },
      include: { items: true, statusLogs: { orderBy: { createdAt: "asc" } } },
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order" },
      { status: 400 }
    );
  }
}
