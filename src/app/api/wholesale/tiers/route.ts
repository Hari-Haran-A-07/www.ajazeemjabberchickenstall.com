import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const all = searchParams.get("all") === "true";

  const where: Record<string, unknown> = {};
  if (category) where.category = category.toUpperCase();
  if (!all) where.isActive = true;

  const tiers = await prisma.wholesaleTier.findMany({
    where,
    orderBy: [{ category: "asc" }, { minKg: "asc" }],
  });

  return NextResponse.json({ tiers });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const tier = await prisma.wholesaleTier.create({
      data: {
        category: String(body.category || "CHICKEN").toUpperCase(),
        minKg: Number(body.minKg || 10),
        pricePerKg:
          body.pricePerKg === null || body.pricePerKg === ""
            ? null
            : Number(body.pricePerKg),
        discountPercent:
          body.discountPercent === null || body.discountPercent === ""
            ? null
            : Number(body.discountPercent),
        deliveryCharge: Number(body.deliveryCharge ?? 0),
        specialCustomerNote: String(body.specialCustomerNote || ""),
        bulkOfferLabel: String(body.bulkOfferLabel || ""),
        validUntil: body.validUntil ? new Date(body.validUntil) : null,
        isActive: Boolean(body.isActive ?? true),
      },
    });
    return NextResponse.json({ tier }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create tier" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "Missing tier id" }, { status: 400 });

    const data: Record<string, unknown> = {};
    if ("category" in body) data.category = String(body.category).toUpperCase();
    if ("minKg" in body) data.minKg = Number(body.minKg);
    if ("pricePerKg" in body) {
      data.pricePerKg =
        body.pricePerKg === null || body.pricePerKg === ""
          ? null
          : Number(body.pricePerKg);
    }
    if ("discountPercent" in body) {
      data.discountPercent =
        body.discountPercent === null || body.discountPercent === ""
          ? null
          : Number(body.discountPercent);
    }
    if ("deliveryCharge" in body) data.deliveryCharge = Number(body.deliveryCharge);
    if ("specialCustomerNote" in body)
      data.specialCustomerNote = String(body.specialCustomerNote);
    if ("bulkOfferLabel" in body) data.bulkOfferLabel = String(body.bulkOfferLabel);
    if ("validUntil" in body)
      data.validUntil = body.validUntil ? new Date(body.validUntil) : null;
    if ("isActive" in body) data.isActive = Boolean(body.isActive);

    const tier = await prisma.wholesaleTier.update({ where: { id }, data });
    return NextResponse.json({ tier });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update tier" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.wholesaleTier.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
