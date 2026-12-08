import React from "react";
import { getDeliverySlotsSafe, getSiteSettings } from "@/lib/store-data";
import { CheckoutClient } from "@/components/shop/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout — Home Delivery",
};

export default async function CheckoutPage() {
  const [settings, slots] = await Promise.all([
    getSiteSettings(),
    getDeliverySlotsSafe(),
  ]);

  return <CheckoutClient settings={settings} slots={slots} />;
}
