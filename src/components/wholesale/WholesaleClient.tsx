"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, MessageCircle, Building2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer, type FooterSettings } from "@/components/layout/Footer";
import { formatInr } from "@/lib/format";
import { buildWholesaleEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export interface WholesaleTierRecord {
  id: string;
  category: string;
  minKg: number;
  pricePerKg: number | null;
  discountPercent: number | null;
  deliveryCharge: number;
  specialCustomerNote: string;
  bulkOfferLabel: string;
  validUntil: string | null;
}

export function WholesaleClient({
  settings,
  tiers,
  initialCategory = "CHICKEN",
  initialKg = 25,
}: {
  settings: FooterSettings;
  tiers: WholesaleTierRecord[];
  initialCategory?: string;
  initialKg?: number;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [requiredKg, setRequiredKg] = useState(initialKg);
  const [quote, setQuote] = useState<{
    quoteMode: string;
    retailPricePerKg: number | null;
    effectivePricePerKg: number | null;
    estimatedSubtotal: number | null;
    deliveryCharge: number | null;
    totalSavings: number | null;
    savingsPercent: number | null;
  } | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [mobile, setMobile] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/wholesale/quote?category=${category}&kg=${requiredKg}`)
      .then((r) => r.json())
      .then((d) => setQuote(d))
      .catch(() => {});
  }, [category, requiredKg]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/wholesale/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          businessName,
          mobile,
          whatsapp: whatsapp || mobile,
          category,
          requiredKg,
          deliveryLocation,
          preferredDate,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not submit wholesale enquiry.");
      } else {
        setSubmittedRef(data.enquiry.referenceCode);
      }
    } catch {
      setErrorMsg("Network error submitting wholesale enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = buildWhatsAppUrl(
    buildWholesaleEnquiryMessage({
      referenceCode: submittedRef || undefined,
      businessName: businessName || "Commercial Buyer",
      customerName: customerName || "Enquiry",
      category,
      requiredKg,
      deliveryLocation: deliveryLocation || "Salamangalam / Nearby",
      preferredDate: preferredDate || "Upcoming order",
    }),
    settings.whatsapp
  );

  return (
    <div className="min-h-screen bg-[#080808] text-[#F8F6F1]">
      <Navbar variant="dark" />

      <section className="mx-auto max-w-7xl px-5 pt-16 pb-24 sm:px-8 sm:pt-24">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-[#C99B55]">
            <Building2 className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              Commercial & Event Bulk Desk
            </span>
          </div>
          <h1 className="font-display mt-3 text-4xl font-bold text-[#F8F6F1] sm:text-6xl">
            Wholesale Supply & Bulk Enquiries
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#D4CFC4]">
            Direct stall-to-kitchen supply for hotels, restaurants, catering
            teams, meat retailers, and function organizers. Enquiry brackets
            show active rates and savings only when configured by stall
            administration.
          </p>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          {/* Dynamic Wholesale Pricing Engine */}
          <div className="space-y-8 lg:col-span-6">
            <div className="bg-[#151515] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold">
                Dynamic Wholesale Estimator
              </h2>

              <div className="mt-6">
                <label className="block text-xs font-medium text-[#888888]">
                  Product Category
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["CHICKEN", "NATTUKOZHI", "MUTTON"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-4 py-2 text-xs font-semibold transition ${
                        category === cat
                          ? "bg-[#C99B55] text-[#080808]"
                          : "bg-[#080808] text-[#D4CFC4]"
                      }`}
                    >
                      {cat === "NATTUKOZHI" ? "நாட்டுக்கோழி" : cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-xs font-medium text-[#888888]">
                  Enquiry Weight Brackets & Custom kg
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[10, 25, 50, 100, 200].map((kg) => (
                    <button
                      key={kg}
                      type="button"
                      onClick={() => setRequiredKg(kg)}
                      className={`px-3.5 py-2 text-xs font-semibold tabular-nums transition ${
                        requiredKg === kg
                          ? "bg-[#F8F6F1] text-[#080808]"
                          : "bg-[#080808] text-[#F8F6F1]"
                      }`}
                    >
                      {kg} kg
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <input
                    type="number"
                    min={5}
                    value={requiredKg}
                    onChange={(e) => setRequiredKg(Math.max(1, Number(e.target.value)))}
                    className="w-32 bg-[#080808] px-3 py-2 text-sm text-[#F8F6F1] tabular-nums outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                  <span className="text-xs text-[#888888]">kg custom weight</span>
                </div>
              </div>

              {/* Quote Result */}
              <div className="mt-8 bg-[#080808] p-6">
                {quote?.quoteMode === "CONFIGURED_RATE" &&
                quote.effectivePricePerKg ? (
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-[#C99B55]">
                        Active Wholesale Price
                      </span>
                      <span className="font-display text-2xl font-bold text-[#F8F6F1] tabular-nums">
                        {formatInr(quote.effectivePricePerKg)} / kg
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-[#888888]">
                        Estimated Batch Value ({requiredKg} kg)
                      </span>
                      <span className="font-display text-2xl font-bold text-[#C99B55] tabular-nums">
                        {formatInr(quote.estimatedSubtotal)}
                      </span>
                    </div>
                    {quote.totalSavings && quote.savingsPercent ? (
                      <p className="pt-2 text-xs text-emerald-400 tabular-nums">
                        Wholesale saving vs retail: {formatInr(quote.totalSavings)}{" "}
                        ({quote.savingsPercent}% off)
                      </p>
                    ) : null}
                    {typeof quote.deliveryCharge === "number" && (
                      <p className="text-xs text-[#888888] tabular-nums">
                        Configured batch delivery fee:{" "}
                        {quote.deliveryCharge === 0
                          ? "Included"
                          : formatInr(quote.deliveryCharge)}
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-semibold text-[#F8F6F1]">
                      Enquiry Weight: {requiredKg} kg (
                      {category === "NATTUKOZHI" ? "நாட்டுக்கோழி" : category})
                    </p>
                    <p className="mt-1.5 text-sm text-[#888888]">
                      No fixed automated discount tier is configured for this
                      bracket—submit the enquiry form to receive a confirmed
                      commercial rate for your delivery date.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Active Admin Configured Tiers List */}
            <div className="bg-[#151515] p-6 sm:p-8">
              <h3 className="font-display text-lg font-bold">
                Wholesale Brackets ({category === "NATTUKOZHI" ? "நாட்டுக்கோழி" : category})
              </h3>
              <div className="mt-4 divide-y divide-[#F8F6F1]/10">
                {tiers
                  .filter((t) => t.category === category)
                  .map((tier) => (
                    <div
                      key={tier.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#F8F6F1] tabular-nums">
                          {tier.minKg} kg+{" "}
                          {tier.bulkOfferLabel ? `— ${tier.bulkOfferLabel}` : ""}
                        </p>
                        {tier.specialCustomerNote && (
                          <p className="text-xs text-[#888888]">
                            {tier.specialCustomerNote}
                          </p>
                        )}
                      </div>
                      <span className="font-semibold text-[#C99B55] tabular-nums">
                        {tier.pricePerKg
                          ? `${formatInr(tier.pricePerKg)}/kg`
                          : tier.discountPercent
                          ? `${tier.discountPercent}% off`
                          : "Enquiry bracket"}
                      </span>
                    </div>
                  ))}
                {tiers.filter((t) => t.category === category).length === 0 && (
                  <p className="py-4 text-sm text-[#888888]">
                    Custom quotes handled directly per batch request.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Wholesale Enquiry Form */}
          <div className="bg-[#151515] p-6 sm:p-10 lg:col-span-6">
            {submittedRef ? (
              <div className="space-y-5 py-6">
                <CheckCircle2 className="h-10 w-10 text-[#C99B55]" />
                <h2 className="font-display text-3xl font-bold text-[#F8F6F1]">
                  Wholesale Enquiry Saved
                </h2>
                <p className="text-base text-[#D4CFC4]">
                  Reference Number:{" "}
                  <strong className="text-[#C99B55] tabular-nums">
                    {submittedRef}
                  </strong>
                </p>
                <p className="text-sm text-[#888888]">
                  Our administrator desk has logged your {requiredKg} kg{" "}
                  {category} enquiry. You can immediately send the structured
                  summary to our WhatsApp desk for rapid confirmation.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-[#C99B55] px-6 py-3.5 text-sm font-semibold text-[#080808]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Send Reference on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="border border-[#F8F6F1]/25 px-5 py-3.5 text-sm text-[#F8F6F1]"
                  >
                    New Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#F8F6F1]">
                  Submit Wholesale Order Enquiry
                </h2>
                <p className="text-sm text-[#888888]">
                  Saved directly to our stall administration queue with instant
                  WhatsApp summary option.
                </p>

                <div className="grid gap-4 pt-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contact Person Name *"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Hotel / Caterer / Business Name *"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Mobile Number *"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="WhatsApp Number (if different)"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    placeholder="Delivery Area / Town *"
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                </div>

                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Cut specification (e.g., 16-piece biryani cut, skinless boneless, morning 6 AM batch)..."
                  className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                />

                {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#C99B55] py-3.5 text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66] disabled:opacity-50"
                >
                  {submitting
                    ? "Submitting Enquiry..."
                    : `Submit ${requiredKg} kg Enquiry`}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer settings={settings} />
    </div>
  );
}
