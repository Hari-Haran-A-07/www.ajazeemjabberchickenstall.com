import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Our Stall — Salamangalam Craft",
};

export default async function AboutPage() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });

  const s = settings ?? {
    businessName: "AJ AZEEM JABBAR CHICKEN MUTTON STALL",
    address: "Road, Balaji Nagar, Salamangalam, Tamil Nadu 601301, India",
    phone: "+91 96008 91616",
    whatsapp: "+91 96008 91616",
    hoursWeekday: "Monday–Saturday: 7:00 AM–8:30 PM",
    hoursSunday: "Sunday: 6:00 AM–8:30 PM",
    halalVerified: false,
    halalBadgeText: "100% HALAL",
    aboutStory:
      "Operating from Balaji Nagar in Salamangalam, Tamil Nadu, AJ Azeem Jabbar Chicken Mutton Stall prepares daily-sourced chicken, traditional நாட்டுக்கோழி, and fresh mutton cuts to order.",
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#F8F6F1]">
      <Navbar variant="dark" />
      <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C99B55]">
          Salamangalam · Balaji Nagar
        </span>
        <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold sm:text-6xl">
          Crafted Daily on the Butcher Block
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D4CFC4]">
          {s.aboutStory}
        </p>

        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <img
              src="/images/intro-rooster-opener.jpg"
              alt="AJ Azeem Jabbar signature kitchen visual"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between bg-[#151515] p-8 lg:col-span-5">
            <div>
              <h2 className="font-display text-2xl font-bold">
                Honest Standards, Transparent Rates
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D4CFC4]">
                Every price, wholesale batch rate, delivery PIN code, and Halal
                verification flag on this platform is managed directly by the
                stall desk—nothing is hardcoded or overstated.
              </p>
            </div>
            <div className="mt-8 space-y-3 border-t border-[#F8F6F1]/10 pt-6 text-sm text-[#D4CFC4]">
              <p>
                <strong className="text-[#F8F6F1]">Address:</strong> {s.address}
              </p>
              <p>
                <strong className="text-[#F8F6F1]">Weekdays:</strong>{" "}
                {s.hoursWeekday}
              </p>
              <p>
                <strong className="text-[#F8F6F1]">Sunday:</strong>{" "}
                {s.hoursSunday}
              </p>
            </div>
            <div className="mt-6 flex gap-3">
              <Link
                href="/chicken"
                className="bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808]"
              >
                Explore Store
              </Link>
              <Link
                href="/wholesale"
                className="border border-[#F8F6F1]/25 px-5 py-3 text-xs font-semibold text-[#F8F6F1]"
              >
                Wholesale Desk
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer settings={s} />
    </div>
  );
}
