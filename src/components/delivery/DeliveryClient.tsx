"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Truck, Clock, Search, ArrowRight, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer, type FooterSettings } from "@/components/layout/Footer";
import { formatInr, ORDER_STATUS_STEPS } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function DeliveryClient({
  settings,
  zones,
  slots,
}: {
  settings: FooterSettings;
  zones: {
    id: string;
    pinCode: string;
    areaName: string;
    deliveryCharge: number;
    freeAboveAmount: number | null;
    estimatedWindow: string;
  }[];
  slots: {
    id: string;
    label: string;
    timeRange: string;
    cutoffNote: string;
  }[];
}) {
  const [pinInput, setPinInput] = useState("601301");
  const [checkResult, setCheckResult] = useState<{
    serviceable?: boolean;
    message?: string;
    deliveryCharge?: number | null;
  } | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(
      `/api/delivery/check?pin=${encodeURIComponent(pinInput)}`
    );
    const data = await res.json();
    setCheckResult(data);
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#F8F6F1]">
      <Navbar variant="dark" />

      <section className="mx-auto max-w-7xl px-5 pt-16 pb-24 sm:px-8 sm:pt-24">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-[#C99B55]">
            <Truck className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              Local Home Delivery
            </span>
          </div>
          <h1 className="font-display mt-3 text-4xl font-bold sm:text-6xl">
            Fresh Cuts Delivered to Your Kitchen
          </h1>
          <p className="mt-4 text-base text-[#D4CFC4]">
            Serving Salamangalam and administrator-approved nearby PIN codes.
            Orders move through explicit stall-verified stages with zero
            unsupported delivery claims.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          {/* PIN Checker + Zones */}
          <div className="space-y-8 lg:col-span-6">
            <div className="bg-[#151515] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold">
                Check Delivery PIN Code
              </h2>
              <form onSubmit={handleCheck} className="mt-4 flex gap-2">
                <input
                  type="text"
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter 6-digit PIN code"
                  className="flex-1 bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808]"
                >
                  <Search className="h-4 w-4" />
                  <span>Verify</span>
                </button>
              </form>

              {checkResult && (
                <div className="mt-4 bg-[#080808] p-4 text-sm">
                  <p
                    className={
                      checkResult.serviceable
                        ? "font-medium text-emerald-400"
                        : "text-[#D4CFC4]"
                    }
                  >
                    {checkResult.message}
                  </p>
                </div>
              )}

              <div className="mt-8">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#888888]">
                  Active Serviceable Zones
                </h3>
                <div className="mt-3 divide-y divide-[#F8F6F1]/10">
                  {zones.map((z) => (
                    <div
                      key={z.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#F8F6F1] tabular-nums">
                          {z.pinCode} — {z.areaName}
                        </p>
                        <p className="text-xs text-[#888888]">
                          {z.estimatedWindow}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-semibold text-[#C99B55]">
                          {formatInr(z.deliveryCharge)}
                        </p>
                        {z.freeAboveAmount && (
                          <p className="text-[11px] text-[#888888]">
                            Free ≥ {formatInr(z.freeAboveAmount)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-[#151515] p-6 text-sm text-[#D4CFC4]">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#C99B55]" />
              <div>
                <p className="font-semibold text-[#F8F6F1]">
                  Need delivery outside listed PIN codes?
                </p>
                <p className="mt-1">
                  Contact our Salamangalam desk directly on WhatsApp (
                  {settings.whatsapp}) to check rider availability before
                  ordering.
                </p>
                <a
                  href={buildWhatsAppUrl(
                    "Hello AJ Azeem Jabbar Stall, can you confirm home delivery availability for my area?",
                    settings.whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs font-semibold text-[#C99B55] hover:underline"
                >
                  Confirm on WhatsApp →
                </a>
              </div>
            </div>
          </div>

          {/* Dispatch Slots + Order Lifecycle */}
          <div className="space-y-8 lg:col-span-6">
            <div className="bg-[#151515] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[#C99B55]">
                <Clock className="h-4 w-4" />
                <h2 className="font-display text-2xl font-bold text-[#F8F6F1]">
                  Available Delivery Windows
                </h2>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {slots.map((slot) => (
                  <div key={slot.id} className="bg-[#080808] p-4">
                    <p className="font-semibold text-[#F8F6F1]">{slot.label}</p>
                    <p className="mt-1 text-sm text-[#C99B55] tabular-nums">
                      {slot.timeRange}
                    </p>
                    {slot.cutoffNote && (
                      <p className="mt-1 text-xs text-[#888888]">
                        {slot.cutoffNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#151515] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold">
                Trackable Order Stages
              </h2>
              <ol className="mt-5 space-y-3">
                {ORDER_STATUS_STEPS.map((s, idx) => (
                  <li key={s.key} className="flex items-center gap-3 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#080808] text-xs font-semibold text-[#C99B55] tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{s.label}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/chicken"
                  className="inline-flex items-center gap-2 bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808]"
                >
                  <span>Start Shopping</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/track"
                  className="border border-[#F8F6F1]/25 px-5 py-3 text-xs font-semibold text-[#F8F6F1]"
                >
                  Track Existing Order
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer settings={settings} />
    </div>
  );
}
