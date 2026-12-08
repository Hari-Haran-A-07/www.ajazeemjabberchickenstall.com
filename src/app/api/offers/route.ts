import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";
  const now = new Date();
  const offers = await prisma.offer.findMany({
    where: all
      ? {}
      : {
          isActive: true,
          OR: [{ validUntil: null }, { validUntil: { gte: now } }],
        },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ offers });
}

export async function POST(request: Request) {
  const body = await request.json();

  // Validate promo code mode for storefront checkout
  if (body.action === "validate") {
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);
    const now = new Date();
    const offer = await prisma.offer.findFirst({
      where: {
        code,
        isActive: true,
        OR: [{ validUntil: null }, { validUntil: { gte: now } }],
      },
    });
    if (!offer) {
      return NextResponse.json(
        { valid: false, error: "Invalid or expired promo code." },
        { status: 404 }
      );
    }
    if (subtotal < offer.minOrderAmount) {
      return NextResponse.json(
        {
          valid: false,
          error: `Minimum order ₹${offer.minOrderAmount} required for ${offer.code}.`,
        },
        { status: 400 }
      );
    }
    const discountAmount =
      offer.discountType === "PERCENT"
        ? Math.round((subtotal * offer.discountValue) / 100)
        : Math.min(subtotal, Math.round(offer.discountValue));

    return NextResponse.json({ valid: true, offer, discountAmount });
  }

  // Admin create offer
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const offer = await prisma.offer.create({
      data: {
        code: String(body.code || "").trim().toUpperCase(),
        title: String(body.title || "").trim(),
        description: String(body.description || "").trim(),
        discountType: body.discountType === "FLAT" ? "FLAT" : "PERCENT",
        discountValue: Number(body.discountValue || 0),
        minOrderAmount: Number(body.minOrderAmount || 0),
        category: body.category ? String(body.category).toUpperCase() : null,
        validUntil: body.validUntil ? new Date(body.validUntil) : null,
        isActive: Boolean(body.isActive ?? true),
      },
    });
    return NextResponse.json({ offer }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create offer" },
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
  if ("isActive" in body) data.isActive = Boolean(body.isActive);
  if ("title" in body) data.title = String(body.title);
  if ("discountValue" in body) data.discountValue = Number(body.discountValue);
  if ("minOrderAmount" in body) data.minOrderAmount = Number(body.minOrderAmount);
  const offer = await prisma.offer.update({ where: { id }, data });
  return NextResponse.json({ offer });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.offer.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
