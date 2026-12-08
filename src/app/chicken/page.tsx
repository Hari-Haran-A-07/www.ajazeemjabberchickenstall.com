import React from "react";
import { getProductsSafe, getSiteSettings } from "@/lib/store-data";
import { ChickenStoreClient } from "@/components/shop/ChickenStoreClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Chicken Store — Fresh Cuts & Retail Orders",
  description:
    "Order fresh chicken cuts, boneless fillets, drumsticks, and mutton from AJ Azeem Jabbar Chicken Mutton Stall, Salamangalam.",
};

export default async function ChickenPage() {
  const [settings, allProducts] = await Promise.all([
    getSiteSettings(),
    getProductsSafe({ category: { in: ["CHICKEN", "MUTTON"] } }),
  ]);

  const products = allProducts.filter(
    (p) => p.category === "CHICKEN" || p.category === "MUTTON"
  );

  return <ChickenStoreClient settings={settings} products={products} />;
}
