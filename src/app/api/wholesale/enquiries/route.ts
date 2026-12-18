import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import {
  clampPositiveNumber,
  isValidIndianMobile,
  normalizeIndianMobile,
  sanitizeText,
} from "@/lib/validation";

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
    const customerName = sanitizeText(body.customerName, 120);
    const businessName = sanitizeText(body.businessName, 160);
    const mobileRaw = sanitizeText(body.mobile, 20);
    const mobile = normalizeIndianMobile(mobileRaw);
    const whatsapp = normalizeIndianMobile(
      sanitizeText(body.whatsapp || mobileRaw, 20)
    );
    const category = sanitizeText(body.category || "CHICKEN", 32).toUpperCase();
    const requiredKg = clampPositiveNumber(body.requiredKg, 1, 10000);
    const deliveryLocation = sanitizeText(body.deliveryLocation, 200);
    const preferredDate = sanitizeText(body.preferredDate, 32);
    const notes = sanitizeText(body.notes, 500);

    if (
      !customerName ||
      !businessName ||
      !isValidIndianMobile(mobileRaw) ||
      !deliveryLocation ||
      !preferredDate ||
      requiredKg === null
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide valid contact details, 10-digit mobile number, location, date, and positive quantity (kg).",
        },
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
