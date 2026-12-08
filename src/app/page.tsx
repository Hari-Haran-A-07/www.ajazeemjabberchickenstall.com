import React from "react";
import { prisma } from "@/lib/prisma";
import { HomepageClient } from "@/components/home/HomepageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, products, faqs, reviews] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.product.findMany({
      where: { isAvailable: true },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    }),
    prisma.faqItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.customerReview.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const fallbackSettings = settings ?? {
    businessName: "AJ AZEEM JABBAR CHICKEN MUTTON STALL",
    shortName: "AJ AZEEM JABBAR",
    tagline: "FRESHNESS. QUALITY. TRUST.",
    address: "Road, Balaji Nagar, Salamangalam, Tamil Nadu 601301, India",
    phone: "+91 96008 91616",
    whatsapp: "+91 96008 91616",
    hoursWeekday: "Monday–Saturday: 7:00 AM–8:30 PM",
    hoursSunday: "Sunday: 6:00 AM–8:30 PM",
    halalVerified: false,
    halalBadgeText: "100% HALAL",
    halalVerificationNote:
      "Halal compliance notice appears only after verification is confirmed in Admin Settings.",
    heroHeadline: "FRESH MEAT. HONEST QUALITY. TRUSTED SERVICE.",
    heroSubheadline:
      "Your trusted destination for quality chicken and traditional நாட்டுக்கோழி.",
    aboutStory:
      "Serving Salamangalam from Balaji Nagar with fresh poultry, country chicken, and custom cuts.",
  };

  const featuredProducts = products.slice(0, 6);
  const chickenProduct = products.find((p) => p.category === "CHICKEN");

  return (
    <HomepageClient
      settings={fallbackSettings}
      featuredProducts={featuredProducts}
      faqs={faqs}
      reviews={reviews.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      }))}
      chickenBasePrice={chickenProduct?.pricePerKg ?? null}
    />
  );
}
