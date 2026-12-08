import React from "react";
import {
  getDeliverySlotsSafe,
  getDeliveryZonesSafe,
  getSiteSettings,
} from "@/lib/store-data";
import { DeliveryClient } from "@/components/delivery/DeliveryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Home Delivery & Service Zones",
  description:
    "Check home delivery PIN code serviceability, dispatch slots, and transparent order tracking in Salamangalam 601301.",
};

export default async function DeliveryPage() {
  const [settings, zones, slots] = await Promise.all([
    getSiteSettings(),
    getDeliveryZonesSafe(),
    getDeliverySlotsSafe(),
  ]);

  return <DeliveryClient settings={settings} zones={zones} slots={slots} />;
}
