import React from "react";
import { prisma } from "@/lib/prisma";
import { WholesaleClient } from "@/components/wholesale/WholesaleClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Wholesale Chicken & Country Chicken Supply",
  description:
    "Bulk meat ordering for hotels, caterers, restaurants, and events in Salamangalam and nearby Tamil Nadu.",
};

export default async function WholesalePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; kg?: string }>;
}) {
  const params = await searchParams;
  const [settings, tiers] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.wholesaleTier.findMany({
      where: { isActive: true },
      orderBy: [{ category: "asc" }, { minKg: "asc" }],
    }),
  ]);

  const fallbackSettings = settings ?? {
    businessName: "AJ AZEEM JABBAR CHICKEN MUTTON STALL",
    address: "Road, Balaji Nagar, Salamangalam, Tamil Nadu 601301, India",
    phone: "+91 96008 91616",
    whatsapp: "+91 96008 91616",
    hoursWeekday: "Monday–Saturday: 7:00 AM–8:30 PM",
    hoursSunday: "Sunday: 6:00 AM–8:30 PM",
    halalVerified: false,
    halalBadgeText: "100% HALAL",
  };

  return (
    <WholesaleClient
      settings={fallbackSettings}
      tiers={tiers.map((t) => ({
        ...t,
        validUntil: t.validUntil ? t.validUntil.toISOString() : null,
      }))}
      initialCategory={
        params.category ? params.category.toUpperCase() : "CHICKEN"
      }
      initialKg={params.kg ? Number(params.kg) || 25 : 25}
    />
  );
}
