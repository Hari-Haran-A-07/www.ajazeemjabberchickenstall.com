import React from "react";
import { getSiteSettings } from "@/lib/store-data";
import { ContactClient } from "@/components/shared/ContactClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact & Location — Salamangalam 601301",
};

export default async function ContactPage() {
  const s = await getSiteSettings();
  return <ContactClient settings={s} />;
}
