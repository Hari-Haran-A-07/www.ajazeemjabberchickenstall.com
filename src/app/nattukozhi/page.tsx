import React from "react";
import { getProductsSafe, getSiteSettings } from "@/lib/store-data";
import { NattukozhiStoreClient } from "@/components/shop/NattukozhiStoreClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "நாட்டுக்கோழி — Traditional Country Chicken",
  description:
    "Traditional Tamil Nadu Country Chicken (நாட்டுக்கோழி) prepared fresh to order at AJ Azeem Jabbar Chicken Mutton Stall, Salamangalam.",
};

export default async function NattukozhiPage() {
  const [settings, allProducts] = await Promise.all([
    getSiteSettings(),
    getProductsSafe({ category: "NATTUKOZHI" }),
  ]);

  const products = allProducts.filter((p) => p.category === "NATTUKOZHI");

  return <NattukozhiStoreClient settings={settings} products={products} />;
}
