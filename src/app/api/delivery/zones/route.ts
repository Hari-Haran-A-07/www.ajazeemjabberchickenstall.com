import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const zones = await prisma.deliveryZone.findMany({
    orderBy: { pinCode: "asc" },
  });
  return NextResponse.json({ zones });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const zone = await prisma.deliveryZone.create({
      data: {
        pinCode: String(body.pinCode || "").trim(),
        areaName: String(body.areaName || "").trim(),
        deliveryCharge: Number(body.deliveryCharge ?? 30),
        freeAboveAmount:
          body.freeAboveAmount === null || body.freeAboveAmount === ""
            ? null
            : Number(body.freeAboveAmount),
        estimatedWindow: String(body.estimatedWindow || "Same-day dispatch"),
        isServiceable: Boolean(body.isServiceable ?? true),
      },
    });
    return NextResponse.json({ zone }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save delivery zone" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const data: Record<string, unknown> = {};
    if ("pinCode" in body) data.pinCode = String(body.pinCode).trim();
    if ("areaName" in body) data.areaName = String(body.areaName).trim();
    if ("deliveryCharge" in body) data.deliveryCharge = Number(body.deliveryCharge);
    if ("freeAboveAmount" in body) {
      data.freeAboveAmount =
        body.freeAboveAmount === null || body.freeAboveAmount === ""
          ? null
          : Number(body.freeAboveAmount);
    }
    if ("estimatedWindow" in body) data.estimatedWindow = String(body.estimatedWindow);
    if ("isServiceable" in body) data.isServiceable = Boolean(body.isServiceable);

    const zone = await prisma.deliveryZone.update({ where: { id }, data });
    return NextResponse.json({ zone });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update zone" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.deliveryZone.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
