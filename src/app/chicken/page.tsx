import React from "react";
import { prisma } from "@/lib/prisma";
import { ChickenStoreClient } from "@/components/shop/ChickenStoreClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Chicken Store — Fresh Cuts & Retail Orders",
  description:
    "Order fresh chicken cuts, boneless fillets, drumsticks, and mutton from AJ Azeem Jabbar Chicken Mutton Stall, Salamangalam.",
};

export default async function ChickenPage() {
  const [settings, products] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.product.findMany({
      where: { category: { in: ["CHICKEN", "MUTTON"] } },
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

  return <ChickenStoreClient settings={fallbackSettings} products={products} />;
}
