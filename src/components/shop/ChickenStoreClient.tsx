"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer, type FooterSettings } from "@/components/layout/Footer";
import { ProductConfigCard, type ProductRecord } from "@/components/shop/ProductConfigCard";
import { useCinematicTransition } from "@/components/providers/TransitionContext";
import { formatInr } from "@/lib/format";

export function ChickenStoreClient({
  settings,
  products,
}: {
  settings: FooterSettings;
  products: ProductRecord[];
}) {
  const { navigateWithTransition } = useCinematicTransition();
  const [filter, setFilter] = useState<"ALL" | "CHICKEN" | "MUTTON">("ALL");

  const chickenProducts = products.filter((p) => p.category === "CHICKEN");
  const muttonProducts = products.filter((p) => p.category === "MUTTON");
  const visible =
    filter === "CHICKEN"
      ? chickenProducts
      : filter === "MUTTON"
      ? muttonProducts
      : products;

  const startingChickenPrice =
    chickenProducts.find((p) => typeof p.pricePerKg === "number")?.pricePerKg ?? null;

  return (
    <div className="min-h-screen bg-[#080808] text-[#F8F6F1]">
      <Navbar variant="dark" />

      {/* Chicken Hero */}
      <section className="relative overflow-hidden bg-[#080808] pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold tracking-[0.2em] text-[#C99B55]">
              OPTION A · FRESH CHICKEN & BUTCHER CUTS
            </span>
            <h1 className="font-display mt-4 text-4xl font-bold text-[#F8F6F1] sm:text-6xl">
              Fresh Chicken. Quality You Can Trust.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D4CFC4]">
              Cleanly dressed daily broiler chicken and custom cuts prepared on
              our Balaji Nagar block—skinless curry cuts, whole dressed birds,
              biryani pieces, and boneless fillets.
            </p>

            <div className="mt-8 flex flex-wrap items-baseline gap-6 border-t border-[#F8F6F1]/10 pt-6">
              <div>
                <p className="text-xs text-[#888888]">Current Configured Rate</p>
                <p className="font-display mt-1 text-3xl font-bold text-[#C99B55] tabular-nums">
                  {startingChickenPrice
                    ? `${formatInr(startingChickenPrice)} / kg`
                    : "Admin Rate Pending"}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#chicken-catalogue"
                  className="bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
                >
                  Select Cuts Below
                </a>
                <button
                  type="button"
                  onClick={() =>
                    navigateWithTransition("/nattukozhi", "நாட்டுக்கோழி", "nattukozhi")
                  }
                  className="border border-[#F8F6F1]/25 px-5 py-3 font-tamil text-xs text-[#F8F6F1] transition hover:border-[#C99B55]"
                >
                  Switch to நாட்டுக்கோழி →
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#151515]">
              <img
                src="/images/chicken-prep-hero.jpg"
                alt="Fresh chicken dressed and portioned on dark walnut butcher block"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Preparation Standards Strip */}
      <section className="bg-[#151515] py-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {[
            "Whole Dressed Bird (Cleaned)",
            "Skinless & With-Skin Curry Cut",
            "Boneless Breast & Cubes",
            "Custom Restaurant & Biryani Cuts",
          ].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <Check className="h-4 w-4 shrink-0 text-[#C99B55]" />
              <span className="text-sm font-medium text-[#F8F6F1]">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Catalogue */}
      <section
        id="chicken-catalogue"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F8F6F1]/10 pb-6">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#F8F6F1]">
              Retail & Stall Catalogue
            </h2>
            <p className="mt-1 text-sm text-[#888888]">
              Choose cut style, weight, and pack count—live pricing updated via
              stall admin.
            </p>
          </div>
          {muttonProducts.length > 0 && (
            <div className="flex gap-2">
              {(["ALL", "CHICKEN", "MUTTON"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-2 text-xs font-semibold transition ${
                    filter === tab
                      ? "bg-[#C99B55] text-[#080808]"
                      : "bg-[#151515] text-[#D4CFC4]"
                  }`}
                >
                  {tab === "ALL" ? "All Cuts" : tab}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((product) => (
            <ProductConfigCard
              key={product.id}
              product={product}
              whatsappNumber={settings.whatsapp}
              theme={product.category === "MUTTON" ? "mutton" : "chicken"}
            />
          ))}
        </div>

        {/* Wholesale Bridge */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 bg-[#151515] p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#F8F6F1]">
              Ordering 10 kg or more for Catering or Retail?
            </h3>
            <p className="mt-2 text-sm text-[#D4CFC4]">
              Check dynamic bulk pricing rules or request a custom commercial rate.
            </p>
          </div>
          <Link
            href="/wholesale?category=CHICKEN"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/wholesale", "WHOLESALE", "wholesale");
            }}
            className="inline-flex shrink-0 items-center gap-2 bg-[#C99B55] px-6 py-3.5 text-sm font-semibold text-[#080808]"
          >
            <span>Open Wholesale Desk</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer settings={settings} />
    </div>
  );
}
