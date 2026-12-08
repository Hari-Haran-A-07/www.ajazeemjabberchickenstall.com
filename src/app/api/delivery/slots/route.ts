import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const slots = await prisma.deliverySlot.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
  return NextResponse.json({ slots });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const slot = await prisma.deliverySlot.create({
      data: {
        label: String(body.label || "").trim(),
        timeRange: String(body.timeRange || "").trim(),
        cutoffNote: String(body.cutoffNote || "").trim(),
        maxOrders: Number(body.maxOrders ?? 25),
        sortOrder: Number(body.sortOrder ?? 10),
        isActive: Boolean(body.isActive ?? true),
      },
    });
    return NextResponse.json({ slot }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create slot" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const id = String(body.id || "");
  const data: Record<string, unknown> = {};
  if ("label" in body) data.label = String(body.label);
  if ("timeRange" in body) data.timeRange = String(body.timeRange);
  if ("cutoffNote" in body) data.cutoffNote = String(body.cutoffNote);
  if ("maxOrders" in body) data.maxOrders = Number(body.maxOrders);
  if ("isActive" in body) data.isActive = Boolean(body.isActive);
  const slot = await prisma.deliverySlot.update({ where: { id }, data });
  return NextResponse.json({ slot });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.deliverySlot.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
