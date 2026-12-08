import React from "react";
import { prisma } from "@/lib/prisma";
import { TrackClient } from "@/components/delivery/TrackClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Track Order Status",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string; mobile?: string }>;
}) {
  const params = await searchParams;
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });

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
    <TrackClient
      settings={fallbackSettings}
      initialOrderNumber={params.orderNumber || ""}
      initialMobile={params.mobile || ""}
    />
  );
}
