import React from "react";
import { prisma } from "@/lib/prisma";
import { ContactClient } from "@/components/shared/ContactClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact & Location — Salamangalam 601301",
};

export default async function ContactPage() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });

  const s = settings ?? {
    businessName: "AJ AZEEM JABBAR CHICKEN MUTTON STALL",
    address: "Road, Balaji Nagar, Salamangalam, Tamil Nadu 601301, India",
    phone: "+91 96008 91616",
    whatsapp: "+91 96008 91616",
    hoursWeekday: "Monday–Saturday: 7:00 AM–8:30 PM",
    hoursSunday: "Sunday: 6:00 AM–8:30 PM",
    halalVerified: false,
    halalBadgeText: "100% HALAL",
  };

  return <ContactClient settings={s} />;
}
