"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Search,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer, type FooterSettings } from "@/components/layout/Footer";
import { ProductConfigCard, type ProductRecord } from "@/components/shop/ProductConfigCard";
import { useCinematicTransition } from "@/components/providers/TransitionContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { formatInr, ORDER_STATUS_STEPS } from "@/lib/format";

gsap.registerPlugin(ScrollTrigger);

export interface FaqRecord {
  id: string;
  question: string;
  tamilQuestion: string;
  answer: string;
}

export interface ReviewRecord {
  id: string;
  customerName: string;
  location: string;
  rating: number;
  comment: string;
  category: string;
  createdAt: string;
}

export interface SiteSettingsRecord extends FooterSettings {
  shortName: string;
  tagline: string;
  halalVerificationNote: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutStory: string;
}

const PREP_STAGES = [
  {
    title: "Daily Morning Sourcing",
    tamil: "தினசரி புதிய கொள்முதல்",
    body: "Fresh poultry and country chicken batches arrive daily at our Balaji Nagar stall ahead of morning opening hours.",
    image: "/images/intro-rooster-opener.jpg",
  },
  {
    title: "Clean Stainless & Timber Prep",
    tamil: "சுத்தமான தயாரிப்பு மேடை",
    body: "Sanitized food-grade stainless surfaces, cold water wash, and dedicated cutting blocks separate broiler chicken and நாட்டுக்கோழி.",
    image: "/images/prep-process-board.jpg",
  },
  {
    title: "Precision Cutting to Your Recipe",
    tamil: "உங்கள் சமையலுக்கு ஏற்ற வெட்டு",
    body: "Whole dressed birds, skinless curry pieces, biryani cuts, boneless breast fillets, or traditional flame-singed நாட்டுக்கோழி cuts.",
    image: "/images/chicken-cuts-detail.jpg",
  },
  {
    title: "Weighed & Dispatched Fresh",
    tamil: "சரியான எடை & விரைவான டெலிவரி",
    body: "Net weight is verified after dressing and cleaning before dispatch across active Salamangalam delivery slots or counter pickup.",
    image: "/images/nattukozhi-whole.jpg",
  },
];

export function HomepageClient({
  settings,
  featuredProducts,
  faqs,
  reviews,
  chickenBasePrice,
}: {
  settings: SiteSettingsRecord;
  featuredProducts: ProductRecord[];
  faqs: FaqRecord[];
  reviews: ReviewRecord[];
  chickenBasePrice: number | null;
}) {
  const { navigateWithTransition, introOpen } = useCinematicTransition();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);

  // Wholesale quick-estimator state
  const [wsCategory, setWsCategory] = useState("CHICKEN");
  const [wsKg, setWsKg] = useState(25);
  const [wsQuote, setWsQuote] = useState<{
    quoteMode: string;
    effectivePricePerKg: number | null;
    estimatedSubtotal: number | null;
    savingsPercent: number | null;
    totalSavings: number | null;
  } | null>(null);

  // Delivery zone check state
  const [pinInput, setPinInput] = useState("601301");
  const [pinResult, setPinResult] = useState<{
    serviceable?: boolean;
    message?: string;
    deliveryCharge?: number | null;
    zone?: { areaName: string; estimatedWindow: string; freeAboveAmount: number | null } | null;
    slots?: { id: string; label: string; timeRange: string }[];
  } | null>(null);

  // FAQ state
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);

  // Review submission state
  const [revName, setRevName] = useState("");
  const [revLocation, setRevLocation] = useState("Salamangalam");
  const [revOrderNo, setRevOrderNo] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revStatus, setRevStatus] = useState<string | null>(null);

  // Contact enquiry state
  const [enqName, setEnqName] = useState("");
  const [enqPhone, setEnqPhone] = useState("");
  const [enqTopic, setEnqTopic] = useState("Retail / Custom Cut");
  const [enqMessage, setEnqMessage] = useState("");
  const [enqStatus, setEnqStatus] = useState<string | null>(null);

  // GSAP ScrollTrigger subtle purposeful choreography
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal-block]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      // Prep stages scroll spy
      gsap.utils.toArray<HTMLElement>("[data-prep-step]").forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => setActiveStage(idx),
          onEnterBack: () => setActiveStage(idx),
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Load wholesale quote when category or kg changes
  useEffect(() => {
    fetch(`/api/wholesale/quote?category=${wsCategory}&kg=${wsKg}`)
      .then((r) => r.json())
      .then((data) => setWsQuote(data))
      .catch(() => {});
  }, [wsCategory, wsKg]);

  // Initial PIN code delivery check
  const checkPin = async (pin: string) => {
    try {
      const res = await fetch(
        `/api/delivery/check?pin=${encodeURIComponent(pin)}`
      );
      const data = await res.json();
      setPinResult(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    checkPin("601301");
  }, []);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevStatus("Submitting...");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: revName,
        location: revLocation,
        orderNumber: revOrderNo,
        rating: revRating,
        comment: revComment,
      }),
    });
    if (res.ok) {
      setRevName("");
      setRevOrderNo("");
      setRevComment("");
      setRevStatus(
        "Thank you. Your review has been queued for verification by the stall administrator."
      );
    } else {
      const d = await res.json();
      setRevStatus(d.error || "Could not submit review.");
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnqStatus("Sending...");
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: enqName,
        phone: enqPhone,
        topic: enqTopic,
        message: enqMessage,
      }),
    });
    if (res.ok) {
      setEnqName("");
      setEnqPhone("");
      setEnqMessage("");
      setEnqStatus("Enquiry received. Our Salamangalam desk will respond shortly.");
    } else {
      const d = await res.json();
      setEnqStatus(d.error || "Submission failed.");
    }
  };

  return (
    <div ref={rootRef} className="min-h-screen bg-[#080808] text-[#F8F6F1]">
      {/* 02. Premium Navigation */}
      <Navbar variant="dark" />

      {/* 03. Main Hero Experience */}
      <section className="relative flex min-h-[90vh] items-end overflow-hidden bg-[#080808] pt-24 pb-16 sm:pb-24">
        <div className="absolute inset-0">
          <img
            src="/images/chicken-prep-hero.jpg"
            alt="Fresh chicken prepared on oiled walnut cutting block at AJ Azeem Jabbar"
            className={`h-full w-full object-cover transition-transform duration-[9000ms] ease-out ${
              introOpen ? "scale-105" : "scale-100"
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(8,8,8,0.94) 0%, rgba(8,8,8,0.72) 55%, rgba(8,8,8,0.35) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-8">
          <div className="max-w-3xl">
            <p className="mb-3 text-[11px] font-medium tracking-[0.18em] text-[#C99B55] sm:mb-4 sm:text-xs">
              SALAMANGALAM, TAMIL NADU · BALAJI NAGAR
            </p>
            <h1 className="font-display text-[30px] leading-[1.02] font-bold text-[#F8F6F1] sm:text-6xl lg:text-7xl">
              {settings.heroHeadline}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D4CFC4] sm:mt-6 sm:text-lg">
              {settings.heroSubheadline}
            </p>

            {/* Primary Dual + Wholesale CTAs */}
            <div className="mt-9 flex flex-wrap gap-3.5">
              <button
                type="button"
                onClick={() =>
                  navigateWithTransition("/chicken", "CHICKEN", "chicken")
                }
                className="flex items-center gap-2.5 bg-[#C99B55] px-6 py-4 text-xs font-semibold tracking-wider text-[#080808] transition hover:bg-[#D9AC66] sm:text-sm"
              >
                <span>EXPLORE CHICKEN</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  navigateWithTransition("/nattukozhi", "நாட்டுக்கோழி", "nattukozhi")
                }
                className="flex items-center gap-2.5 bg-[#392417] px-6 py-4 font-tamil text-xs font-semibold tracking-wide text-[#F8F6F1] transition hover:bg-[#4d3221] sm:text-sm"
              >
                <span>EXPLORE நாட்டுக்கோழி</span>
                <ArrowRight className="h-4 w-4 text-[#C99B55]" />
              </button>

              <button
                type="button"
                onClick={() =>
                  navigateWithTransition("/wholesale", "WHOLESALE", "wholesale")
                }
                className="border border-[#F8F6F1]/30 bg-[#080808]/60 px-6 py-4 text-xs font-semibold tracking-wider text-[#F8F6F1] transition hover:border-[#C99B55] hover:text-[#C99B55] sm:text-sm"
              >
                WHOLESALE ENQUIRY
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 04. Two Signature Product Experiences: CHICKEN vs நாட்டுக்கோழி */}
      <section aria-label="Choose Chicken or Nattukozhi experience" className="bg-[#080808]">
        <div className="grid min-h-[76vh] lg:grid-cols-2">
          {/* OPTION A: CHICKEN */}
          <div
            onClick={() =>
              navigateWithTransition("/chicken", "CHICKEN", "chicken")
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ")
                navigateWithTransition("/chicken", "CHICKEN", "chicken");
            }}
            className="group relative flex min-h-[480px] cursor-pointer flex-col justify-end overflow-hidden bg-[#080808] p-8 sm:p-14"
          >
            <img
              src="/images/intro-rooster-cut.jpg"
              alt="Fresh chicken preparation on rustic butcher block"
              className="absolute inset-0 h-full w-full object-cover opacity-65 transition duration-700 group-hover:scale-105 group-hover:opacity-80"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(8,8,8,0.2) 0%, rgba(8,8,8,0.92) 100%)",
              }}
            />
            <div className="relative z-10">
              <span className="text-xs font-semibold tracking-[0.18em] text-[#C99B55]">
                OPTION A · RETAIL & BULK CUTS
              </span>
              <h2 className="font-display mt-3 text-4xl font-bold text-[#F8F6F1] sm:text-5xl">
                CHICKEN
              </h2>
              <p className="mt-3 max-w-md text-base text-[#D4CFC4]">
                Fresh Chicken. Quality You Can Trust. Cut to order from{" "}
                <strong className="text-[#F8F6F1] tabular-nums">
                  {chickenBasePrice ? `${formatInr(chickenBasePrice)} / kg` : "daily stall rates"}
                </strong>
                .
              </p>
              <div className="mt-6 inline-flex items-center gap-2 border-b border-[#C99B55] pb-1 text-sm font-semibold text-[#C99B55] transition group-hover:gap-3">
                <span>Enter Chicken Store</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* OPTION B: நாட்டுக்கோழி (Distinct Earth Heritage Identity) */}
          <div
            onClick={() =>
              navigateWithTransition("/nattukozhi", "நாட்டுக்கோழி", "nattukozhi")
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ")
                navigateWithTransition("/nattukozhi", "நாட்டுக்கோழி", "nattukozhi");
            }}
            className="group relative flex min-h-[480px] cursor-pointer flex-col justify-end overflow-hidden bg-[#392417] p-8 sm:p-14"
          >
            <img
              src="/images/nattukozhi-hero.jpg"
              alt="Traditional Tamil Nadu country chicken Nattukozhi cuts on tamarind wood and banana leaf"
              className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-85"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(57,36,23,0.22) 0%, rgba(35,22,14,0.95) 100%)",
              }}
            />
            <div className="relative z-10">
              <span className="font-tamil text-xs font-semibold tracking-wider text-[#C99B55]">
                OPTION B · பாரம்பரிய நாட்டு வளர்ப்பு
              </span>
              <h2 className="font-tamil mt-3 text-4xl font-bold text-[#F8F6F1] sm:text-5xl">
                நாட்டுக்கோழி
              </h2>
              <p className="mt-3 max-w-md text-base text-[#D4CFC4]">
                Traditional Country Chicken. Flame-singed & turmeric-washed
                preparations priced transparently by our stall desk.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 border-b border-[#C99B55] pb-1 font-tamil text-sm font-semibold text-[#C99B55] transition group-hover:gap-3">
                <span>நாட்டுக்கோழி பகுதிக்குச் செல்லவும்</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05. Featured Products */}
      <section
        id="featured-products"
        data-reveal-block
        className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
              Fresh Cuts Ready Today
            </h2>
            <p className="mt-3 max-w-xl text-base text-[#D4CFC4]">
              Configure cut style, weight, and packs directly. All prices sync in
              real time with our Salamangalam stall dashboard.
            </p>
          </div>
          <div className="flex gap-4 text-sm font-medium">
            <Link
              href="/chicken"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/chicken", "CHICKEN", "chicken");
              }}
              className="text-[#C99B55] hover:underline"
            >
              All Chicken Cuts →
            </Link>
            <Link
              href="/nattukozhi"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/nattukozhi", "நாட்டுக்கோழி", "nattukozhi");
              }}
              className="font-tamil text-[#F8F6F1] hover:text-[#C99B55]"
            >
              நாட்டுக்கோழி →
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductConfigCard
              key={product.id}
              product={product}
              whatsappNumber={settings.whatsapp}
              theme={
                product.category === "NATTUKOZHI"
                  ? "nattukozhi"
                  : product.category === "MUTTON"
                  ? "mutton"
                  : "chicken"
              }
            />
          ))}
        </div>
      </section>

      {/* 06. Our Preparation Process (Sticky Scroll Stage) */}
      <section className="bg-[#151515] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-14 max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
              Our Preparation Craft
            </h2>
            <p className="mt-3 text-base text-[#D4CFC4]">
              Every bird and cut passes through four strict stall routines before
              it leaves our counter.
            </p>
          </div>

          <div className="grid gap-12 lg:grid-cols-12">
            {/* Sticky Photo Stage */}
            <div className="lg:col-span-6">
              <div className="lg:sticky lg:top-28">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080808]">
                  {PREP_STAGES.map((stage, idx) => (
                    <img
                      key={stage.title}
                      src={stage.image}
                      alt={stage.title}
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                        activeStage === idx ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-3 text-xs text-[#888888]">
                  Stage {activeStage + 1} of {PREP_STAGES.length} —{" "}
                  {PREP_STAGES[activeStage].title}
                </p>
              </div>
            </div>

            {/* Scrolling Narrative Steps */}
            <div className="space-y-20 lg:col-span-6 lg:py-10">
              {PREP_STAGES.map((stage, idx) => (
                <div
                  key={stage.title}
                  data-prep-step
                  className={`transition-opacity duration-300 ${
                    activeStage === idx ? "opacity-100" : "opacity-50"
                  }`}
                >
                  <p className="font-tamil text-sm text-[#C99B55]">
                    {stage.tamil}
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-bold text-[#F8F6F1] sm:text-3xl">
                    {stage.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#D4CFC4]">
                    {stage.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 07. Quality & Halal Assurance (Strictly Conditional on Admin Verification) */}
      <section
        data-reveal-block
        className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <img
              src="/images/prep-process-board.jpg"
              alt="Clean stainless butcher block and knives at AJ Azeem Jabbar"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-[#C99B55]">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-semibold tracking-wider uppercase">
                Quality & Compliance
              </span>
            </div>

            {settings.halalVerified ? (
              <>
                <h2 className="font-display mt-3 text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
                  {settings.halalBadgeText} Verified Preparation
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#D4CFC4]">
                  Verified by stall administration: all chicken,{" "}
                  <span className="font-tamil">நாட்டுக்கோழி</span>, and mutton
                  batches prepared at AJ Azeem Jabbar follow verified Halal
                  standards alongside strict daily sanitation.
                </p>
              </>
            ) : (
              <>
                <h2 className="font-display mt-3 text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
                  Honest Standards. Daily Freshness.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#D4CFC4]">
                  Every cut is processed fresh at our Balaji Nagar stall using
                  chilled potable water and sanitized blades.
                </p>
                <div className="mt-5 border-l-2 border-[#C99B55] bg-[#151515] p-4 text-sm text-[#D4CFC4]">
                  {settings.halalVerificationNote}
                </div>
              </>
            )}

            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#F8F6F1]/10 pt-6">
              <div>
                <p className="font-display text-xl font-bold text-[#F8F6F1]">
                  Zero Pre-Frozen Stock
                </p>
                <p className="mt-1 text-sm text-[#888888]">
                  Daily batch turnover aligned with stall hours.
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-[#F8F6F1]">
                  Separate Country Block
                </p>
                <p className="mt-1 text-sm text-[#888888]">
                  Dedicated preparation space for{" "}
                  <span className="font-tamil">நாட்டுக்கோழி</span>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 08. Retail Purchasing */}
      <section className="bg-[#151515]">
        <div className="mx-auto grid max-w-7xl items-center lg:grid-cols-12">
          <div className="px-5 py-20 sm:px-8 lg:col-span-6 lg:pr-12">
            <h2 className="font-display text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
              Retail Cuts for Home Kitchens
            </h2>
            <p className="mt-4 text-base text-[#D4CFC4]">
              Order exact family portions—from 500 g boneless cubes to whole
              dressed weekend birds—trimmed cleanly on request.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-y-3 text-sm text-[#F8F6F1]">
              <li>• Whole Dressed Bird</li>
              <li>• Skinless Curry Cut</li>
              <li>• With-Skin Curry Cut</li>
              <li>• Biryani Medium Pieces</li>
              <li>• Boneless Breast & Cubes</li>
              <li>• Custom Butcher Cut</li>
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  navigateWithTransition("/chicken", "CHICKEN", "chicken")
                }
                className="bg-[#C99B55] px-6 py-3.5 text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
              >
                Shop Chicken Retail
              </button>
              <button
                type="button"
                onClick={() =>
                  navigateWithTransition("/nattukozhi", "நாட்டுக்கோழி", "nattukozhi")
                }
                className="border border-[#F8F6F1]/25 px-6 py-3.5 font-tamil text-sm text-[#F8F6F1] transition hover:border-[#C99B55]"
              >
                நாட்டுக்கோழி ஆர்டர்
              </button>
            </div>
          </div>
          <div className="h-full min-h-[380px] lg:col-span-6">
            <img
              src="/images/chicken-cuts-detail.jpg"
              alt="Fresh retail boneless fillets and skinless curry chicken cuts"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 09. Wholesale Purchasing Automation Preview */}
      <section
        data-reveal-block
        className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
      >
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
              Wholesale & Bulk Supply
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#D4CFC4]">
              Built for hotels, restaurants, catering kitchens, meat retailers,
              and marriage or festival events across Salamangalam and nearby
              towns.
            </p>
            <p className="mt-4 text-sm text-[#888888]">
              Select an enquiry quantity to inspect current administrator-configured
              wholesale pricing, or submit a direct custom requirement.
            </p>
            <button
              type="button"
              onClick={() =>
                navigateWithTransition("/wholesale", "WHOLESALE", "wholesale")
              }
              className="mt-8 inline-flex items-center gap-2 bg-[#F8F6F1] px-6 py-3.5 text-sm font-semibold text-[#080808] transition hover:bg-[#C99B55]"
            >
              <span>Open Full Wholesale Desk</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="bg-[#151515] p-6 sm:p-10 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F8F6F1]/10 pb-5">
              <h3 className="font-display text-xl font-bold">
                Live Wholesale Quote Estimator
              </h3>
              <div className="flex gap-2">
                {["CHICKEN", "NATTUKOZHI", "MUTTON"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setWsCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold transition ${
                      wsCategory === cat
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
              <p className="text-xs text-[#888888]">
                Select Enquiry Quantity (configurable in Admin)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[10, 25, 50, 100, 200].map((kg) => (
                  <button
                    key={kg}
                    type="button"
                    onClick={() => setWsKg(kg)}
                    className={`px-4 py-2 text-sm font-semibold tabular-nums transition ${
                      wsKg === kg
                        ? "bg-[#F8F6F1] text-[#080808]"
                        : "bg-[#080808] text-[#F8F6F1] hover:border-[#C99B55]"
                    }`}
                  >
                    {kg} kg
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 bg-[#080808] p-6">
              {wsQuote?.quoteMode === "CONFIGURED_RATE" &&
              wsQuote.effectivePricePerKg ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#C99B55]">
                      Configured Wholesale Rate ({wsKg} kg)
                    </p>
                    <p className="font-display mt-1 text-3xl font-bold text-[#F8F6F1] tabular-nums">
                      {formatInr(wsQuote.effectivePricePerKg)} / kg
                    </p>
                    {wsQuote.totalSavings && wsQuote.savingsPercent ? (
                      <p className="mt-1 text-xs text-emerald-400 tabular-nums">
                        Estimated saving: {formatInr(wsQuote.totalSavings)} (
                        {wsQuote.savingsPercent}% vs retail)
                      </p>
                    ) : null}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#888888]">Estimated Batch Total</p>
                    <p className="font-display text-3xl font-bold text-[#C99B55] tabular-nums">
                      {formatInr(wsQuote.estimatedSubtotal)}
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-[#F8F6F1]">
                    Enquiry Quantity: {wsKg} kg ({wsCategory === "NATTUKOZHI" ? "நாட்டுக்கோழி" : wsCategory})
                  </p>
                  <p className="mt-1 text-sm text-[#888888]">
                    This bracket is an enquiry quantity—our administrator sets
                    commercial rates and event batch pricing per order date.
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/wholesale?category=${wsCategory}&kg=${wsKg}`}
                  className="bg-[#C99B55] px-5 py-2.5 text-xs font-semibold text-[#080808]"
                >
                  Request {wsKg} kg Wholesale Quote
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    `Hello AJ Azeem Jabbar Wholesale Desk, requesting commercial quote for ${wsKg} kg ${wsCategory}.`,
                    settings.whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-[#F8F6F1]/25 px-5 py-2.5 text-xs font-semibold text-[#F8F6F1]"
                >
                  Confirm on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Home Delivery & Order Status Transparency */}
      <section className="bg-[#151515] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-[#C99B55]">
                <Truck className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Salamangalam Local Delivery
                </span>
              </div>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
                Home Delivery & Order Tracking
              </h2>
              <p className="mt-4 text-base text-[#D4CFC4]">
                Check PIN code serviceability before ordering, choose a stall
                dispatch slot, and track your real order progress by reference
                number—without false GPS promises.
              </p>

              <div className="mt-8 bg-[#080808] p-6">
                <label className="block text-xs font-medium text-[#888888]">
                  Verify Delivery PIN Code
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter PIN (e.g. 601301)"
                    className="flex-1 bg-[#151515] px-4 py-2.5 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                  <button
                    type="button"
                    onClick={() => checkPin(pinInput)}
                    className="flex items-center gap-1.5 bg-[#C99B55] px-5 py-2.5 text-xs font-semibold text-[#080808]"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Check</span>
                  </button>
                </div>

                {pinResult && (
                  <div className="mt-4 text-sm">
                    <p
                      className={
                        pinResult.serviceable
                          ? "font-medium text-emerald-400"
                          : "text-[#D4CFC4]"
                      }
                    >
                      {pinResult.message}
                    </p>
                    {pinResult.serviceable && pinResult.zone && (
                      <p className="mt-1 text-xs text-[#888888] tabular-nums">
                        Standard delivery: {formatInr(pinResult.deliveryCharge)}
                        {pinResult.zone.freeAboveAmount
                          ? ` · Free above ${formatInr(
                              pinResult.zone.freeAboveAmount
                            )}`
                          : ""}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/delivery"
                  className="bg-[#F8F6F1] px-5 py-3 text-xs font-semibold text-[#080808] transition hover:bg-[#C99B55]"
                >
                  View Delivery Slots
                </Link>
                <Link
                  href="/track"
                  className="border border-[#F8F6F1]/25 px-5 py-3 text-xs font-semibold text-[#F8F6F1] transition hover:border-[#C99B55]"
                >
                  Track an Order
                </Link>
              </div>
            </div>

            {/* Real Order Status Lifecycle */}
            <div className="bg-[#080808] p-8 lg:col-span-6">
              <h3 className="font-display text-xl font-bold text-[#F8F6F1]">
                Real-Time Order Lifecycle
              </h3>
              <p className="mt-2 text-sm text-[#888888]">
                Every status step is updated directly by our Salamangalam stall
                team as your cut is prepared and dispatched.
              </p>
              <ol className="mt-6 space-y-4">
                {ORDER_STATUS_STEPS.map((step, idx) => (
                  <li key={step.key} className="flex items-center gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#151515] text-xs font-semibold text-[#C99B55] tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-medium text-[#F8F6F1]">
                      {step.label}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Why Choose AJ Azeem Jabbar? */}
      <section
        data-reveal-block
        className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
      >
        <h2 className="font-display max-w-2xl text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
          Why Salamangalam Chooses AJ Azeem Jabbar
        </h2>

        <div className="mt-14 grid gap-px bg-[#F8F6F1]/10 md:grid-cols-2">
          {[
            {
              title: "Cut to Order on the Block",
              desc: "Nothing sits pre-packed in plastic trays for days. Your portion is weighed and trimmed after your order arrives.",
            },
            {
              title: "Dedicated Country Chicken Handling",
              desc: "Traditional நாட்டுக்கோழி receives dedicated preparation tools, optional flame-singeing, and turmeric wash.",
            },
            {
              title: "Retail & Bulk Under One Stall",
              desc: "Order 500 g for a family curry or schedule 100 kg+ commercial catering batches with live admin coordination.",
            },
            {
              title: "Direct Stall Access on WhatsApp",
              desc: "Speak directly with +91 96008 91616 in Balaji Nagar for daily rate checks, custom cuts, or dispatch updates.",
            },
          ].map((pillar) => (
            <div key={pillar.title} className="bg-[#080808] p-8 sm:p-10">
              <h3 className="font-display text-xl font-bold text-[#F8F6F1]">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D4CFC4]">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 12. Customer Reviews (Zero Fabricated Testimonials — DB Driven) */}
      <section className="bg-[#151515] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
                Customer Feedback
              </h2>
              <p className="mt-3 text-base text-[#D4CFC4]">
                Verified customer experiences approved by our stall team. We never
                publish unverified or fabricated testimonials.
              </p>

              {reviews.length > 0 ? (
                <div className="mt-8 space-y-4">
                  {reviews.map((rev) => (
                    <blockquote
                      key={rev.id}
                      className="bg-[#080808] p-6"
                    >
                      <p className="text-sm leading-relaxed text-[#F8F6F1]">
                        “{rev.comment}”
                      </p>
                      <footer className="mt-4 flex items-center justify-between text-xs text-[#888888]">
                        <span>
                          <strong className="text-[#C99B55]">
                            {rev.customerName}
                          </strong>{" "}
                          {rev.location ? `· ${rev.location}` : ""}
                        </span>
                        <span className="tabular-nums">
                          Rating: {rev.rating}/5
                        </span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              ) : (
                <div className="mt-8 bg-[#080808] p-8">
                  <p className="text-base font-medium text-[#F8F6F1]">
                    No published customer reviews yet.
                  </p>
                  <p className="mt-2 text-sm text-[#888888]">
                    Once you complete a purchase or counter visit in Salamangalam,
                    submit your honest feedback using the form—approved entries
                    appear here.
                  </p>
                </div>
              )}
            </div>

            <div className="bg-[#080808] p-6 sm:p-8 lg:col-span-5">
              <h3 className="font-display text-xl font-bold text-[#F8F6F1]">
                Leave Order Feedback
              </h3>
              <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
                <input
                  type="text"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={revLocation}
                    onChange={(e) => setRevLocation(e.target.value)}
                    placeholder="Area (e.g. Salamangalam)"
                    className="w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none"
                  />
                  <input
                    type="text"
                    value={revOrderNo}
                    onChange={(e) => setRevOrderNo(e.target.value)}
                    placeholder="Order Ref (optional)"
                    className="w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#888888]">Rating (1–5)</label>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="mt-1 w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share how your order or custom cut turned out..."
                  className="w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                />
                <button
                  type="submit"
                  className="w-full bg-[#C99B55] py-3 text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
                >
                  Submit Feedback
                </button>
                {revStatus && (
                  <p className="text-xs text-[#C99B55]">{revStatus}</p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 13. Frequently Asked Questions */}
      <section
        data-reveal-block
        className="mx-auto max-w-4xl px-5 py-24 sm:px-8 sm:py-32"
      >
        <h2 className="font-display text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
          Frequently Asked Questions
        </h2>
        <div className="mt-10 divide-y divide-[#F8F6F1]/10">
          {faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <div>
                    <p className="text-base font-semibold text-[#F8F6F1] sm:text-lg">
                      {faq.question}
                    </p>
                    {faq.tamilQuestion && (
                      <p className="mt-1 font-tamil text-xs text-[#C99B55]">
                        {faq.tamilQuestion}
                      </p>
                    )}
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#C99B55] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-4 text-sm leading-relaxed text-[#D4CFC4]">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* 14. Location & Contact (Salamangalam) */}
      <section className="bg-[#151515] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-bold text-[#F8F6F1] sm:text-5xl">
                Visit Our Salamangalam Stall
              </h2>
              <div className="mt-8 space-y-5 text-base text-[#D4CFC4]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#C99B55]" />
                  <div>
                    <p className="font-semibold text-[#F8F6F1]">Address</p>
                    <p>{settings.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-1 h-5 w-5 shrink-0 text-[#C99B55]" />
                  <div>
                    <p className="font-semibold text-[#F8F6F1]">Opening Hours</p>
                    <p>{settings.hoursWeekday}</p>
                    <p>{settings.hoursSunday}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-1 h-5 w-5 shrink-0 text-[#C99B55]" />
                  <div>
                    <p className="font-semibold text-[#F8F6F1]">
                      Phone & WhatsApp
                    </p>
                    <p>{settings.phone}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="bg-[#F8F6F1] px-5 py-3 text-xs font-semibold text-[#080808]"
                >
                  Call {settings.phone}
                </a>
                <a
                  href={buildWhatsAppUrl(
                    "Hello AJ Azeem Jabbar Stall, I would like directions / stall assistance.",
                    settings.whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Balaji+Nagar+Salamangalam+Tamil+Nadu+601301"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-[#F8F6F1]/25 px-5 py-3 text-xs font-semibold text-[#F8F6F1]"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>

            {/* Direct Enquiry Form */}
            <div className="bg-[#080808] p-6 sm:p-10 lg:col-span-6">
              <h3 className="font-display text-2xl font-bold text-[#F8F6F1]">
                Send an Enquiry to the Desk
              </h3>
              <form onSubmit={handleEnquirySubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={enqName}
                    onChange={(e) => setEnqName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                  <input
                    type="tel"
                    required
                    value={enqPhone}
                    onChange={(e) => setEnqPhone(e.target.value)}
                    placeholder="Mobile Number"
                    className="w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                </div>
                <select
                  value={enqTopic}
                  onChange={(e) => setEnqTopic(e.target.value)}
                  className="w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none"
                >
                  <option>Retail / Custom Cut</option>
                  <option>நாட்டுக்கோழி Daily Rate</option>
                  <option>Delivery PIN Code Check</option>
                  <option>Wholesale & Catering</option>
                </select>
                <textarea
                  required
                  rows={3}
                  value={enqMessage}
                  onChange={(e) => setEnqMessage(e.target.value)}
                  placeholder="How can our stall assist you?"
                  className="w-full bg-[#151515] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 bg-[#C99B55] py-3.5 text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
                >
                  <span>Send Enquiry</span>
                </button>
                {enqStatus && (
                  <p className="flex items-center gap-2 text-xs text-[#C99B55]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{enqStatus}</span>
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 15. Premium Footer */}
      <Footer settings={settings} />
    </div>
  );
}
