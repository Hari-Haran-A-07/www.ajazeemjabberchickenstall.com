import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import {
  clampPositiveNumber,
  isValidIndianMobile,
  isValidPinCode,
  normalizeIndianMobile,
  normalizePinCode,
  sanitizeText,
} from "@/lib/validation";

interface IncomingOrderItem {
  productId: string;
  prepStyle: string;
  weightKg: number;
  quantity: number;
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const where = status && status !== "ALL" ? { status } : {};

  const orders = await prisma.order.findMany({
    where,
    include: { items: true, statusLogs: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = sanitizeText(body.customerName, 120);
    const mobileRaw = sanitizeText(body.mobile, 20);
    const mobile = normalizeIndianMobile(mobileRaw);
    const address = sanitizeText(body.address, 300);
    const landmark = sanitizeText(body.landmark, 160);
    const pinCode = normalizePinCode(String(body.pinCode || ""));
    const deliveryInstructions = sanitizeText(body.deliveryInstructions, 300);
    const deliverySlotLabel = sanitizeText(body.deliverySlotLabel, 120);
    const paymentMethod = String(body.paymentMethod || "COD").toUpperCase();
    const paymentReference = sanitizeText(body.paymentReference, 64);
    const offerCode = sanitizeText(body.offerCode, 32).toUpperCase();
    const itemsInput = (body.items || []) as IncomingOrderItem[];

    if (
      !customerName ||
      !isValidIndianMobile(mobileRaw) ||
      !address ||
      !isValidPinCode(pinCode) ||
      !deliverySlotLabel ||
      !Array.isArray(itemsInput) ||
      itemsInput.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide a valid name, 10-digit Indian mobile number, address, 6-digit PIN code, delivery slot, and cart items.",
        },
        { status: 400 }
      );
    }

    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });

    if (paymentMethod === "COD" && settings && !settings.codEnabled) {
      return NextResponse.json(
        { error: "Cash on delivery is currently disabled." },
        { status: 400 }
      );
    }
    if (paymentMethod === "UPI" && settings && !settings.upiEnabled) {
      return NextResponse.json(
        { error: "UPI payment is currently disabled." },
        { status: 400 }
      );
    }
    if (paymentMethod === "RAZORPAY") {
      return NextResponse.json(
        { error: "Online gateway checkout must verify via /api/payments/razorpay." },
        { status: 400 }
      );
    }

    const zone = await prisma.deliveryZone.findUnique({ where: { pinCode } });
    if (!zone || !zone.isServiceable) {
      return NextResponse.json(
        {
          error: `PIN code ${pinCode} is not in an active home delivery zone. Please confirm delivery via WhatsApp (+91 96008 91616).`,
        },
        { status: 400 }
      );
    }

    // Validate products & compute totals strictly from DB rates
    const productIds = itemsInput.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotal = 0;
    const verifiedItems: {
      productId: string;
      productName: string;
      category: string;
      prepStyle: string;
      weightKg: number;
      quantity: number;
      pricePerKg: number;
      lineTotal: number;
      totalKgNeeded: number;
    }[] = [];

    for (const item of itemsInput) {
      const product = productMap.get(item.productId);
      if (!product || !product.isAvailable) {
        return NextResponse.json(
          { error: `Selected product is currently unavailable.` },
          { status: 400 }
        );
      }
      if (typeof product.pricePerKg !== "number" || product.pricePerKg <= 0) {
        return NextResponse.json(
          {
            error: `${product.name} does not have an active online price configured yet. Please confirm daily rate via WhatsApp.`,
          },
          { status: 400 }
        );
      }
      const weightKg = clampPositiveNumber(item.weightKg, 0.25, 250);
      const quantity = clampPositiveNumber(item.quantity, 1, 100);
      if (weightKg === null || quantity === null) {
        return NextResponse.json(
          { error: "Invalid weight or pack quantity specified." },
          { status: 400 }
        );
      }
      const roundedQty = Math.round(quantity);
      const totalKgNeeded = weightKg * roundedQty;
      if (product.stockKg < totalKgNeeded) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${product.name} (${product.stockKg} kg available).`,
          },
          { status: 400 }
        );
      }
      const lineTotal = Math.round(product.pricePerKg * totalKgNeeded);
      subtotal += lineTotal;
      verifiedItems.push({
        productId: product.id,
        productName: product.name,
        category: product.category,
        prepStyle: sanitizeText(item.prepStyle || "Standard Cut", 80),
        weightKg,
        quantity: roundedQty,
        pricePerKg: product.pricePerKg,
        lineTotal,
        totalKgNeeded,
      });
    }

    // Apply promo code if supplied
    let discountAmount = 0;
    let appliedOfferCode = "";
    if (offerCode) {
      const now = new Date();
      const offer = await prisma.offer.findFirst({
        where: {
          code: offerCode,
          isActive: true,
          OR: [{ validUntil: null }, { validUntil: { gte: now } }],
        },
      });
      if (offer && subtotal >= offer.minOrderAmount) {
        discountAmount =
          offer.discountType === "PERCENT"
            ? Math.round((subtotal * offer.discountValue) / 100)
            : Math.min(subtotal, Math.round(offer.discountValue));
        appliedOfferCode = offer.code;
      }
    }

    const qualifiesFree =
      typeof zone.freeAboveAmount === "number" && subtotal >= zone.freeAboveAmount;
    const deliveryCharge = qualifiesFree ? 0 : zone.deliveryCharge;
    const totalAmount = Math.max(0, subtotal - discountAmount + deliveryCharge);

    const paymentStatus =
      paymentMethod === "UPI" ? "PENDING_VERIFICATION" : "PENDING";

    const existingCount = await prisma.order.count();
    const orderNumber = `AJ-${new Date().getFullYear()}-${String(
      existingCount + 1
    ).padStart(4, "0")}`;

    const createdOrder = await prisma.$transaction(async (tx) => {
      for (const item of verifiedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockKg: { decrement: item.totalKgNeeded } },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          customerName,
          mobile,
          address,
          landmark,
          pinCode,
          deliveryInstructions,
          deliverySlotLabel,
          paymentMethod,
          paymentStatus,
          paymentReference,
          subtotal,
          deliveryCharge,
          discountAmount,
          offerCode: appliedOfferCode,
          totalAmount,
          status: "ORDER_RECEIVED",
          items: {
            create: verifiedItems.map((i) => ({
              productId: i.productId,
              productName: i.productName,
              category: i.category,
              prepStyle: i.prepStyle,
              weightKg: i.weightKg,
              quantity: i.quantity,
              pricePerKg: i.pricePerKg,
              lineTotal: i.lineTotal,
            })),
          },
          statusLogs: {
            create: {
              status: "ORDER_RECEIVED",
              note:
                paymentMethod === "UPI"
                  ? "Order received; UPI payment reference queued for stall verification."
                  : "Order received at AJ Azeem Jabbar stall desk.",
              updatedBy: "customer",
            },
          },
        },
        include: { items: true, statusLogs: true },
      });

      await tx.analyticsEvent.create({
        data: {
          eventType: "ORDER_COMPLETED",
          value: totalAmount,
        },
      });

      return order;
    });

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order placement failed" },
      { status: 400 }
    );
  }
}
