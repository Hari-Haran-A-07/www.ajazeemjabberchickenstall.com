import React from "react";
import { prisma } from "@/lib/prisma";
import { CheckoutClient } from "@/components/shop/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout — Home Delivery",
};

export default async function CheckoutPage() {
  const [settings, slots] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.deliverySlot.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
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
    upiId: "",
    upiMerchantName: "AJ Azeem Jabbar Stall",
    codEnabled: true,
    upiEnabled: true,
    gatewayEnabled: false,
  };

  return <CheckoutClient settings={fallbackSettings} slots={slots} />;
}
