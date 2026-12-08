"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, ShieldAlert, Tag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer, type FooterSettings } from "@/components/layout/Footer";
import { useCart } from "@/components/providers/CartContext";
import { formatInr, formatWeight } from "@/lib/format";
import { buildOrderAssistMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export interface CheckoutSettings extends FooterSettings {
  upiId: string;
  upiMerchantName: string;
  codEnabled: boolean;
  upiEnabled: boolean;
  gatewayEnabled: boolean;
}

export function CheckoutClient({
  settings,
  slots,
}: {
  settings: CheckoutSettings;
  slots: { id: string; label: string; timeRange: string }[];
}) {
  const { items, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [pinCode, setPinCode] = useState("601301");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [deliverySlotLabel, setDeliverySlotLabel] = useState(
    slots[0] ? `${slots[0].label} (${slots[0].timeRange})` : "Morning Dispatch"
  );

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "UPI" | "RAZORPAY">(
    settings.codEnabled ? "COD" : "UPI"
  );
  const [upiReference, setUpiReference] = useState("");

  // Delivery zone check
  const [zoneInfo, setZoneInfo] = useState<{
    serviceable: boolean;
    deliveryCharge: number | null;
    message: string;
  } | null>(null);

  // Promo code
  const [promoInput, setPromoInput] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedOfferCode, setAppliedOfferCode] = useState("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalAmount: number;
    mobile: string;
    paymentMethod: string;
    paymentStatus: string;
  } | null>(null);

  useEffect(() => {
    if (items.length > 0) {
      fetch("/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType: "CHECKOUT_STARTED", value: subtotal }),
      }).catch(() => {});
    }
  }, [items.length, subtotal]);

  useEffect(() => {
    if (!pinCode.trim()) return;
    fetch(
      `/api/delivery/check?pin=${encodeURIComponent(
        pinCode.trim()
      )}&subtotal=${subtotal}`
    )
      .then((r) => r.json())
      .then((d) => setZoneInfo(d))
      .catch(() => {});
  }, [pinCode, subtotal]);

  const applyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoMsg(null);
    const res = await fetch("/api/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "validate",
        code: promoInput.trim(),
        subtotal,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.valid) {
      setDiscountAmount(0);
      setAppliedOfferCode("");
      setPromoMsg(data.error || "Code not applicable.");
    } else {
      setDiscountAmount(data.discountAmount);
      setAppliedOfferCode(data.offer.code);
      setPromoMsg(`Applied ${data.offer.code}: -${formatInr(data.discountAmount)}`);
    }
  };

  const deliveryFee =
    zoneInfo?.serviceable && typeof zoneInfo.deliveryCharge === "number"
      ? zoneInfo.deliveryCharge
      : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (paymentMethod === "RAZORPAY") {
      setErrorMsg(
        "Online payment gateway requires live merchant Razorpay keys on the server. Please select Cash on Delivery or UPI."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          mobile,
          address,
          landmark,
          pinCode,
          deliveryInstructions,
          deliverySlotLabel,
          paymentMethod,
          paymentReference: paymentMethod === "UPI" ? upiReference : "",
          offerCode: appliedOfferCode,
          items: items.map((i) => ({
            productId: i.productId,
            prepStyle: i.prepStyle,
            weightKg: i.weightKg,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not place order.");
      } else {
        setConfirmedOrder(data.order);
        clearCart();
      }
    } catch {
      setErrorMsg("Network error submitting order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#F8F6F1]">
      <Navbar variant="dark" />

      <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        {confirmedOrder ? (
          <div className="mx-auto max-w-2xl bg-[#151515] p-8 sm:p-12">
            <CheckCircle2 className="h-12 w-12 text-[#C99B55]" />
            <h1 className="font-display mt-5 text-3xl font-bold sm:text-4xl">
              Order Received
            </h1>
            <p className="mt-3 text-base text-[#D4CFC4]">
              Reference Number:{" "}
              <strong className="text-[#C99B55] tabular-nums">
                {confirmedOrder.orderNumber}
              </strong>
            </p>
            <div className="mt-6 space-y-2 bg-[#080808] p-5 text-sm text-[#D4CFC4]">
              <p>
                Payable Amount:{" "}
                <strong className="text-[#F8F6F1] tabular-nums">
                  {formatInr(confirmedOrder.totalAmount)}
                </strong>
              </p>
              <p>
                Payment Method: <strong>{confirmedOrder.paymentMethod}</strong> (
                {confirmedOrder.paymentStatus.replace(/_/g, " ")})
              </p>
              <p>Registered Mobile: {confirmedOrder.mobile}</p>
            </div>
            <p className="mt-4 text-xs text-[#888888]">
              Use your order reference and mobile number anytime on the Track
              Order page to view live stall preparation updates.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/track?orderNumber=${encodeURIComponent(
                  confirmedOrder.orderNumber
                )}&mobile=${encodeURIComponent(confirmedOrder.mobile)}`}
                className="bg-[#C99B55] px-6 py-3.5 text-sm font-semibold text-[#080808]"
              >
                Track Order Status
              </Link>
              <a
                href={buildWhatsAppUrl(
                  buildOrderAssistMessage(
                    confirmedOrder.orderNumber,
                    confirmedOrder.mobile
                  ),
                  settings.whatsapp
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 border border-[#F8F6F1]/25 px-6 py-3.5 text-sm text-[#F8F6F1]"
              >
                <MessageCircle className="h-4 w-4 text-[#C99B55]" />
                <span>Share on WhatsApp</span>
              </a>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-[#151515] p-12 text-center">
            <h1 className="font-display text-3xl font-bold">
              Your cart is empty
            </h1>
            <p className="mt-3 text-sm text-[#888888]">
              Add fresh chicken cuts before proceeding to delivery checkout.
            </p>
            <Link
              href="/chicken"
              className="mt-6 inline-block bg-[#C99B55] px-6 py-3 text-sm font-semibold text-[#080808]"
            >
              Browse Chicken Catalogue
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid gap-10 lg:grid-cols-12">
            {/* Customer & Delivery Details */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <h1 className="font-display text-3xl font-bold sm:text-4xl">
                  Home Delivery Checkout
                </h1>
                <p className="mt-2 text-sm text-[#888888]">
                  Enter your delivery address in Salamangalam or an active zone.
                </p>
              </div>

              <div className="space-y-4 bg-[#151515] p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold">
                  Delivery Information
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Mobile Number *"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Street / Door No. Full Address *"
                  className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Landmark (e.g., Near School)"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="PIN Code (e.g. 601301) *"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                </div>

                {zoneInfo && (
                  <p
                    className={`text-xs ${
                      zoneInfo.serviceable ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {zoneInfo.message}
                  </p>
                )}

                <input
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Cutting or Delivery Instructions (optional)"
                  className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none"
                />
              </div>

              {/* Delivery Slot */}
              <div className="space-y-4 bg-[#151515] p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold">
                  Select Delivery Slot
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {slots.map((slot) => {
                    const val = `${slot.label} (${slot.timeRange})`;
                    const active = deliverySlotLabel === val;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setDeliverySlotLabel(val)}
                        className={`p-4 text-left transition ${
                          active
                            ? "border border-[#C99B55] bg-[#080808]"
                            : "bg-[#080808] opacity-75 hover:opacity-100"
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#F8F6F1]">
                          {slot.label}
                        </p>
                        <p className="mt-1 text-xs text-[#C99B55] tabular-nums">
                          {slot.timeRange}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-4 bg-[#151515] p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold">
                  Payment Method
                </h2>
                <div className="space-y-3">
                  {settings.codEnabled && (
                    <label className="flex cursor-pointer items-center justify-between bg-[#080808] p-4">
                      <div>
                        <p className="text-sm font-semibold">Cash on Delivery</p>
                        <p className="text-xs text-[#888888]">
                          Pay cash or scan stall QR on delivery.
                        </p>
                      </div>
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "COD"}
                        onChange={() => setPaymentMethod("COD")}
                        className="accent-[#C99B55]"
                      />
                    </label>
                  )}

                  {settings.upiEnabled && (
                    <div className="bg-[#080808] p-4">
                      <label className="flex cursor-pointer items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">
                            UPI Direct Transfer (Verified by Stall Desk)
                          </p>
                          <p className="text-xs text-[#888888]">
                            {settings.upiId
                              ? `Pay to UPI ID: ${settings.upiId} (${settings.upiMerchantName})`
                              : "Confirm UPI ID with stall admin or enter transfer reference after paying."}
                          </p>
                        </div>
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === "UPI"}
                          onChange={() => setPaymentMethod("UPI")}
                          className="accent-[#C99B55]"
                        />
                      </label>
                      {paymentMethod === "UPI" && (
                        <input
                          type="text"
                          value={upiReference}
                          onChange={(e) => setUpiReference(e.target.value)}
                          placeholder="Enter 12-digit UPI UTR / Reference (verified by stall)"
                          className="mt-3 w-full bg-[#151515] px-4 py-2.5 text-xs text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                        />
                      )}
                    </div>
                  )}

                  <div className="bg-[#080808] p-4 opacity-75">
                    <label className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">
                          Online Card / Netbanking Gateway
                        </p>
                        <p className="text-xs text-[#888888]">
                          {settings.gatewayEnabled
                            ? "Server-verified Razorpay checkout."
                            : "Not active yet — activates after merchant gateway keys are configured."}
                        </p>
                      </div>
                      <input
                        type="radio"
                        name="paymentMethod"
                        disabled={!settings.gatewayEnabled}
                        checked={paymentMethod === "RAZORPAY"}
                        onChange={() => setPaymentMethod("RAZORPAY")}
                        className="accent-[#C99B55]"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary Column */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 bg-[#151515] p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold">
                  Order Summary
                </h2>
                <ul className="mt-5 divide-y divide-[#F8F6F1]/10">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-start justify-between gap-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#F8F6F1]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#888888]">
                          {item.prepStyle} · {formatWeight(item.weightKg)} ×{" "}
                          {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums">
                        {formatInr(
                          Math.round(
                            item.pricePerKg * item.weightKg * item.quantity
                          )
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Promo Code */}
                <div className="mt-5 border-t border-[#F8F6F1]/10 pt-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo Code"
                      className="flex-1 bg-[#080808] px-3 py-2 text-xs text-[#F8F6F1] uppercase outline-none"
                    />
                    <button
                      type="button"
                      onClick={applyPromo}
                      className="flex items-center gap-1 bg-[#080808] px-4 py-2 text-xs font-semibold text-[#C99B55]"
                    >
                      <Tag className="h-3 w-3" />
                      <span>Apply</span>
                    </button>
                  </div>
                  {promoMsg && (
                    <p className="mt-2 text-xs text-[#C99B55]">{promoMsg}</p>
                  )}
                </div>

                {/* Totals */}
                <div className="mt-5 space-y-2 border-t border-[#F8F6F1]/10 pt-4 text-sm">
                  <div className="flex justify-between text-[#D4CFC4]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatInr(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Offer ({appliedOfferCode})</span>
                      <span className="tabular-nums">
                        -{formatInr(discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#D4CFC4]">
                    <span>Delivery Charge</span>
                    <span className="tabular-nums">
                      {zoneInfo?.serviceable
                        ? deliveryFee === 0
                          ? "Free"
                          : formatInr(deliveryFee)
                        : "Zone check required"}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#F8F6F1]/10 pt-3 text-lg font-bold text-[#F8F6F1]">
                    <span>Total</span>
                    <span className="text-[#C99B55] tabular-nums">
                      {formatInr(finalTotal)}
                    </span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="mt-4 flex items-start gap-2 bg-red-950/50 p-3 text-xs text-red-200">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || zoneInfo?.serviceable === false}
                  className="mt-6 w-full bg-[#C99B55] py-4 text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {submitting ? "Confirming Order..." : "Confirm Order"}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>

      <Footer settings={settings} />
    </div>
  );
}
