import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const enquiries = await prisma.wholesaleEnquiry.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ enquiries });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const businessName = String(body.businessName || "").trim();
    const mobile = String(body.mobile || "").trim();
    const whatsapp = String(body.whatsapp || mobile).trim();
    const category = String(body.category || "CHICKEN").toUpperCase();
    const requiredKg = Number(body.requiredKg || 0);
    const deliveryLocation = String(body.deliveryLocation || "").trim();
    const preferredDate = String(body.preferredDate || "").trim();
    const notes = String(body.notes || "").trim();

    if (
      !customerName ||
      !businessName ||
      !mobile ||
      !deliveryLocation ||
      !preferredDate ||
      requiredKg <= 0
    ) {
      return NextResponse.json(
        { error: "Please complete all required wholesale enquiry fields." },
        { status: 400 }
      );
    }

    // Look up if admin configured an active wholesale tier for this weight/category
    const now = new Date();
    const matchedTier = await prisma.wholesaleTier.findFirst({
      where: {
        category,
        isActive: true,
        minKg: { lte: requiredKg },
        OR: [{ validUntil: null }, { validUntil: { gte: now } }],
      },
      orderBy: { minKg: "desc" },
    });

    const retailProduct = await prisma.product.findFirst({
      where: { category, isAvailable: true },
      orderBy: { sortOrder: "asc" },
    });

    let quotedPricePerKg: number | null = null;
    if (matchedTier?.pricePerKg) {
      quotedPricePerKg = matchedTier.pricePerKg;
    } else if (matchedTier?.discountPercent && retailProduct?.pricePerKg) {
      quotedPricePerKg = Math.round(
        retailProduct.pricePerKg * (1 - matchedTier.discountPercent / 100)
      );
    }

    const estimatedTotal =
      quotedPricePerKg !== null ? Math.round(quotedPricePerKg * requiredKg) : null;

    const count = await prisma.wholesaleEnquiry.count();
    const referenceCode = `WS-${new Date().getFullYear()}-${String(count + 1).padStart(
      4,
      "0"
    )}`;

    const enquiry = await prisma.wholesaleEnquiry.create({
      data: {
        referenceCode,
        customerName,
        businessName,
        mobile,
        whatsapp,
        category,
        requiredKg,
        quotedPricePerKg,
        estimatedTotal,
        deliveryLocation,
        preferredDate,
        notes,
        status: "NEW",
      },
    });

    await prisma.analyticsEvent.create({
      data: {
        eventType: "WHOLESALE_ENQUIRY",
        category,
        value: estimatedTotal ?? undefined,
      },
    });

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit enquiry" },
      { status: 400 }
    );
  }
}
