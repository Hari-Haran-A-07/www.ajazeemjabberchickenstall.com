import React from "react";
import {
  getApprovedReviewsSafe,
  getFaqsSafe,
  getProductsSafe,
  getSiteSettings,
} from "@/lib/store-data";
import { HomepageClient } from "@/components/home/HomepageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, products, faqs, reviews] = await Promise.all([
    getSiteSettings(),
    getProductsSafe({ isAvailable: true }),
    getFaqsSafe(),
    getApprovedReviewsSafe(),
  ]);

  const featuredProducts = products.slice(0, 6);
  const chickenProduct = products.find((p) => p.category === "CHICKEN");

  return (
    <HomepageClient
      settings={settings}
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
