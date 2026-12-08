import React from "react";
import { prisma } from "@/lib/prisma";
import { DeliveryClient } from "@/components/delivery/DeliveryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Home Delivery & Service Zones",
  description:
    "Check home delivery PIN code serviceability, dispatch slots, and transparent order tracking in Salamangalam 601301.",
};

export default async function DeliveryPage() {
  const [settings, zones, slots] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.deliveryZone.findMany({
      where: { isServiceable: true },
      orderBy: { pinCode: "asc" },
    }),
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
  };

  return (
    <DeliveryClient settings={fallbackSettings} zones={zones} slots={slots} />
  );
}
