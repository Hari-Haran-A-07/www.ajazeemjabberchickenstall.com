import React from "react";
import { getSiteSettings } from "@/lib/store-data";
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
  const settings = await getSiteSettings();

  return (
    <TrackClient
      settings={settings}
      initialOrderNumber={params.orderNumber || ""}
      initialMobile={params.mobile || ""}
    />
  );
}
