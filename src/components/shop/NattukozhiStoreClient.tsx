"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer, type FooterSettings } from "@/components/layout/Footer";
import { ProductConfigCard, type ProductRecord } from "@/components/shop/ProductConfigCard";
import { useCinematicTransition } from "@/components/providers/TransitionContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function NattukozhiStoreClient({
  settings,
  products,
}: {
  settings: FooterSettings;
  products: ProductRecord[];
}) {
  const { navigateWithTransition } = useCinematicTransition();

  return (
    <div className="min-h-screen bg-[#23160E] text-[#F8F6F1]">
      <Navbar variant="earth" />

      {/* Distinct Country Chicken Heritage Hero */}
      <section className="relative overflow-hidden bg-[#392417] pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="font-tamil text-xs font-semibold tracking-wider text-[#C99B55]">
              OPTION B · பாரம்பரிய நாட்டுக்கோழி
            </span>
            <h1 className="font-tamil mt-4 text-4xl font-bold text-[#F8F6F1] sm:text-6xl">
              நாட்டுக்கோழி
            </h1>
            <p className="font-display mt-2 text-xl font-medium text-[#C99B55]">
              Traditional Country Chicken · Salamangalam
            </p>
            <p className="mt-5 max-w-xl font-tamil text-base leading-relaxed text-[#F8F6F1]/90">
              சுவையும் சத்தும் நிறைந்த பாரம்பரிய நாட்டுக்கோழி. நெருப்பில்
              வாட்டி மஞ்சள் தடவிய தயாரிப்பு, குழம்பு வெட்டு மற்றும் நாட்டுக்கோழி
              ரசம் துண்டுகள் உங்கள் விருப்பப்படி தயாரிக்கப்படும்.
            </p>
            <p className="mt-3 text-sm text-[#D4CFC4]">
              Country chicken rates are controlled exclusively through the stall
              administrator dashboard based on daily village farm batches.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#nattukozhi-catalogue"
                className="bg-[#C99B55] px-6 py-3.5 font-tamil text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
              >
                நாட்டுக்கோழி வகைகள்
              </a>
              <a
                href={buildWhatsAppUrl(
                  "Hello AJ Azeem Jabbar Stall, please confirm today's நாட்டுக்கோழி availability and rate per kg.",
                  settings.whatsapp
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 border border-[#F8F6F1]/30 px-6 py-3.5 text-sm font-semibold text-[#F8F6F1] transition hover:border-[#C99B55]"
              >
                <MessageCircle className="h-4 w-4 text-[#C99B55]" />
                <span>Confirm Today’s Rate</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#160D08]">
              <img
                src="/images/nattukozhi-hero.jpg"
                alt="Traditional Tamil Nadu country chicken Nattukozhi cuts with banana leaf and forged aruval"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Distinct Traditional Preparation Methods */}
      <section className="bg-[#160D08] py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 md:grid-cols-3">
          {[
            {
              tamil: "நெருப்பில் வாட்டி மஞ்சள் தடவியது",
              title: "Flame-Singed & Turmeric Wash",
              desc: "Authentic traditional outer clean finish ideal for village-style Nattukozhi kulambu.",
            },
            {
              tamil: "பாரம்பரிய குழம்பு & சுக்கா வெட்டு",
              title: "Kulambu & Chukka Portions",
              desc: "Firm country chicken bone-in cuts proportioned evenly for slow-simmered gravies and pepper roast.",
            },
            {
              tamil: "தினசரி நேரடி விலை நிர்ணயம்",
              title: "Admin-Controlled Daily Pricing",
              desc: "We never invent static country chicken prices—live rates appear here immediately once updated by the stall owner.",
            },
          ].map((item) => (
            <div key={item.title} className="bg-[#23160E] p-7">
              <p className="font-tamil text-sm font-semibold text-[#C99B55]">
                {item.tamil}
              </p>
              <h2 className="font-display mt-2 text-xl font-bold text-[#F8F6F1]">
                {item.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D4CFC4]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* நாட்டுக்கோழி Catalogue */}
      <section
        id="nattukozhi-catalogue"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F8F6F1]/15 pb-6">
          <div>
            <h2 className="font-tamil text-3xl font-bold text-[#F8F6F1] sm:text-4xl">
              நாட்டுக்கோழி தயாரிப்புகள்
            </h2>
            <p className="mt-1 text-sm text-[#D4CFC4]">
              Select weight and preparation style to order directly (when daily
              admin rate is set) or confirm today’s batch on WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              navigateWithTransition("/chicken", "CHICKEN", "chicken")
            }
            className="text-xs font-semibold text-[#C99B55] hover:underline"
          >
            View Broiler Chicken Store →
          </button>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {products.map((product) => (
            <ProductConfigCard
              key={product.id}
              product={product}
              whatsappNumber={settings.whatsapp}
              theme="nattukozhi"
            />
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 bg-[#392417] p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h3 className="font-tamil text-2xl font-bold text-[#F8F6F1]">
              திருமண விருந்து மற்றும் மொத்த நாட்டுக்கோழி தேவைக்கு
            </h3>
            <p className="mt-2 text-sm text-[#D4CFC4]">
              Submit advance bulk enquiries for events, functions, or catering
              kitchens requiring authentic நாட்டுக்கோழி batches.
            </p>
          </div>
          <Link
            href="/wholesale?category=NATTUKOZHI"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/wholesale", "WHOLESALE", "wholesale");
            }}
            className="inline-flex shrink-0 items-center gap-2 bg-[#C99B55] px-6 py-3.5 text-sm font-semibold text-[#080808]"
          >
            <span>Country Chicken Wholesale</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer settings={settings} />
    </div>
  );
}
