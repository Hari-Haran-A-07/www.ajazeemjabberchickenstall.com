import React from "react";
import { getSiteSettings, getWholesaleTiersSafe } from "@/lib/store-data";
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
    getSiteSettings(),
    getWholesaleTiersSafe(),
  ]);

  return (
    <WholesaleClient
      settings={settings}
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
