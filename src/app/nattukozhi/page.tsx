import React from "react";
import { prisma } from "@/lib/prisma";
import { NattukozhiStoreClient } from "@/components/shop/NattukozhiStoreClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "நாட்டுக்கோழி — Traditional Country Chicken",
  description:
    "Traditional Tamil Nadu Country Chicken (நாட்டுக்கோழி) prepared fresh to order at AJ Azeem Jabbar Chicken Mutton Stall, Salamangalam.",
};

export default async function NattukozhiPage() {
  const [settings, products] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.product.findMany({
      where: { category: "NATTUKOZHI" },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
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

  return <NattukozhiStoreClient settings={fallbackSettings} products={products} />;
}
