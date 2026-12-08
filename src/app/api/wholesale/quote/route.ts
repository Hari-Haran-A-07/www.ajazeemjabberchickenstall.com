import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FALLBACK_PRODUCTS } from "@/lib/store-data";

/**
 * Dynamic wholesale pricing engine:
 * - Reads active retail product base price & admin-configured WholesaleTier rows.
 * - Never fabricates savings: only displays savings if retailPrice > effectiveWholesalePrice.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = String(searchParams.get("category") || "CHICKEN").toUpperCase();
  const kg = Math.max(1, Number(searchParams.get("kg") || 10));

  let retailPricePerKg: number | null =
    FALLBACK_PRODUCTS.find((p) => p.category === category)?.pricePerKg ?? null;
  let matchedTier = null;

  try {
    const retailProduct = await prisma.product.findFirst({
      where: { category, isAvailable: true },
      orderBy: { sortOrder: "asc" },
    });
    retailPricePerKg = retailProduct?.pricePerKg ?? null;

    const now = new Date();
    const tiers = await prisma.wholesaleTier.findMany({
      where: {
        category,
        isActive: true,
        minKg: { lte: kg },
        OR: [{ validUntil: null }, { validUntil: { gte: now } }],
      },
      orderBy: { minKg: "desc" },
    });
    matchedTier = tiers[0] ?? null;
  } catch {
    matchedTier = null;
  }

  let effectivePricePerKg: number | null = null;
  if (matchedTier) {
    if (typeof matchedTier.pricePerKg === "number" && matchedTier.pricePerKg > 0) {
      effectivePricePerKg = matchedTier.pricePerKg;
    } else if (
      typeof matchedTier.discountPercent === "number" &&
      matchedTier.discountPercent > 0 &&
      typeof retailPricePerKg === "number"
    ) {
      effectivePricePerKg = Math.round(
        retailPricePerKg * (1 - matchedTier.discountPercent / 100)
      );
    }
  }

  let savingsPerKg: number | null = null;
  let totalSavings: number | null = null;
  let savingsPercent: number | null = null;

  if (
    typeof effectivePricePerKg === "number" &&
    typeof retailPricePerKg === "number" &&
    retailPricePerKg > effectivePricePerKg
  ) {
    savingsPerKg = retailPricePerKg - effectivePricePerKg;
    totalSavings = Math.round(savingsPerKg * kg);
    savingsPercent = Math.round((savingsPerKg / retailPricePerKg) * 100);
  }

  return NextResponse.json({
    category,
    kg,
    retailPricePerKg,
    matchedTier,
    quoteMode: typeof effectivePricePerKg === "number" ? "CONFIGURED_RATE" : "ENQUIRY_ONLY",
    effectivePricePerKg,
    estimatedSubtotal:
      typeof effectivePricePerKg === "number"
        ? Math.round(effectivePricePerKg * kg)
        : null,
    deliveryCharge: matchedTier?.deliveryCharge ?? null,
    savingsPerKg,
    totalSavings,
    savingsPercent,
  });
}
