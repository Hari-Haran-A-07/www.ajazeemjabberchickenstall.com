"use client";

import React, { useEffect, useState } from "react";
import { Search, MessageCircle, Check, Printer } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer, type FooterSettings } from "@/components/layout/Footer";
import { formatInr, formatWeight, ORDER_STATUS_LABELS, ORDER_STATUS_STEPS } from "@/lib/format";
import { buildOrderAssistMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  mobile: string;
  address: string;
  pinCode: string;
  deliverySlotLabel: string;
  paymentMethod: string;
  paymentStatus: string;
  totalAmount: number;
  status: string;
  items: {
    id: string;
    productName: string;
    prepStyle: string;
    weightKg: number;
    quantity: number;
    lineTotal: number;
  }[];
  statusLogs: {
    id: string;
    status: string;
    note: string;
    createdAt: string;
  }[];
}

export function TrackClient({
  settings,
  initialOrderNumber = "",
  initialMobile = "",
}: {
  settings: FooterSettings;
  initialOrderNumber?: string;
  initialMobile?: string;
}) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [mobile, setMobile] = useState(initialMobile);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const performLookup = async (ordNo: string, mob: string) => {
    if (!ordNo.trim() || !mob.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(
          ordNo.trim()
        )}&mobile=${encodeURIComponent(mob.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setErrorMsg(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setErrorMsg("Unable to fetch order status right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber && initialMobile) {
      performLookup(initialOrderNumber, initialMobile);
    }
  }, [initialOrderNumber, initialMobile]);

  const activeStepIndex = order
    ? ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="min-h-screen bg-[#080808] text-[#F8F6F1]">
      <Navbar variant="dark" />

      <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-24">
        <h1 className="font-display text-3xl font-bold sm:text-5xl">
          Track Your Order
        </h1>
        <p className="mt-3 text-sm text-[#D4CFC4]">
          Enter your AJ Azeem Jabbar order reference and registered mobile
          number to inspect live preparation and dispatch updates.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            performLookup(orderNumber, mobile);
          }}
          className="mt-8 grid gap-3 bg-[#151515] p-6 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order Ref (e.g. AJ-2026-0001)"
            className="bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] uppercase outline-none focus:ring-1 focus:ring-[#C99B55] sm:col-span-5"
          />
          <input
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="Registered Mobile Number"
            className="bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55] sm:col-span-4"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-[#C99B55] px-5 py-3 text-sm font-semibold text-[#080808] sm:col-span-3"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? "Checking..." : "Check Status"}</span>
          </button>
        </form>

        {errorMsg && (
          <p className="mt-4 bg-[#151515] p-4 text-sm text-amber-300">
            {errorMsg}
          </p>
        )}

        {order && (
          <div className="mt-10 space-y-8 bg-[#151515] p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F8F6F1]/10 pb-6">
              <div>
                <p className="text-xs text-[#C99B55]">Order Reference</p>
                <h2 className="font-display text-2xl font-bold tabular-nums">
                  {order.orderNumber}
                </h2>
                <p className="mt-1 text-xs text-[#888888]">
                  Slot: {order.deliverySlotLabel} · PIN {order.pinCode}
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block bg-[#C99B55] px-3 py-1 text-xs font-semibold text-[#080808]">
                  {ORDER_STATUS_LABELS[order.status] || order.status}
                </span>
                <p className="mt-2 font-display text-xl font-bold tabular-nums">
                  {formatInr(order.totalAmount)}
                </p>
              </div>
            </div>

            {order.status === "CANCELLED" ? (
              <div className="bg-red-950/40 p-4 text-sm text-red-200">
                This order has been cancelled. Contact {settings.phone} if you
                need assistance.
              </div>
            ) : (
              <ol className="grid gap-3 sm:grid-cols-3">
                {ORDER_STATUS_STEPS.map((step, idx) => {
                  const done = activeStepIndex >= idx;
                  return (
                    <li
                      key={step.key}
                      className={`p-4 ${
                        done
                          ? "border-l-2 border-[#C99B55] bg-[#080808]"
                          : "bg-[#080808]/50 opacity-50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-5 w-5 items-center justify-center text-[11px] font-bold ${
                            done
                              ? "bg-[#C99B55] text-[#080808]"
                              : "bg-[#151515] text-[#888888]"
                          }`}
                        >
                          {done ? <Check className="h-3 w-3" /> : idx + 1}
                        </span>
                        <span className="text-xs font-semibold">{step.label}</span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#888888]">
                  Items Ordered
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        {item.productName} ({item.prepStyle},{" "}
                        {formatWeight(item.weightKg)} × {item.quantity})
                      </span>
                      <span className="tabular-nums">
                        {formatInr(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#888888]">
                  Stall Status History
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-[#D4CFC4]">
                  {order.statusLogs.map((log) => (
                    <li key={log.id} className="border-l border-[#C99B55]/50 pl-3">
                      <span className="font-semibold text-[#F8F6F1]">
                        {ORDER_STATUS_LABELS[log.status] || log.status}
                      </span>
                      {log.note ? ` — ${log.note}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#F8F6F1]/10 pt-5 print:hidden">
              <a
                href={buildWhatsAppUrl(
                  buildOrderAssistMessage(order.orderNumber, order.mobile),
                  settings.whatsapp
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Ask Stall Desk on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 border border-[#F8F6F1]/25 px-5 py-3 text-xs font-semibold text-[#F8F6F1] transition hover:border-[#C99B55]"
              >
                <Printer className="h-4 w-4 text-[#C99B55]" />
                <span>Print Order Receipt</span>
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer settings={settings} />
    </div>
  );
}
