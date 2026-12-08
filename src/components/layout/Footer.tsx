"use client";

import React from "react";
import Link from "next/link";
import { Phone, MapPin, Clock, MessageCircle } from "lucide-react";
import { useCinematicTransition } from "@/components/providers/TransitionContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export interface FooterSettings {
  businessName: string;
  address: string;
  phone: string;
  whatsapp: string;
  hoursWeekday: string;
  hoursSunday: string;
  halalVerified: boolean;
  halalBadgeText: string;
}

export function Footer({ settings }: { settings: FooterSettings }) {
  const { navigateWithTransition } = useCinematicTransition();

  return (
    <footer className="border-t border-[#F8F6F1]/10 bg-[#080808] pt-20 pb-12 text-[#F8F6F1]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand & Address */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-[#F8F6F1]">
              {settings.businessName}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D4CFC4]">
              Fresh retail cuts, traditional{" "}
              <span className="font-tamil text-[#C99B55]">நாட்டுக்கோழி</span>,
              and bulk commercial meat supply from Salamangalam, Tamil Nadu.
            </p>

            <div className="mt-6 space-y-3 text-sm text-[#D4CFC4]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C99B55]" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C99B55]" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="hover:text-[#C99B55]"
                >
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C99B55]" />
                <span>
                  {settings.hoursWeekday}
                  <br />
                  {settings.hoursSunday}
                </span>
              </p>
            </div>
          </div>

          {/* Store Navigation */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold text-[#C99B55]">Store & Services</h3>
            <ul className="mt-4 grid grid-cols-2 gap-y-3 text-sm text-[#D4CFC4]">
              <li>
                <Link
                  href="/chicken"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/chicken", "CHICKEN", "chicken");
                  }}
                  className="hover:text-[#F8F6F1]"
                >
                  Chicken Store
                </Link>
              </li>
              <li>
                <Link
                  href="/nattukozhi"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/nattukozhi", "நாட்டுக்கோழி", "nattukozhi");
                  }}
                  className="font-tamil hover:text-[#F8F6F1]"
                >
                  நாட்டுக்கோழி
                </Link>
              </li>
              <li>
                <Link
                  href="/wholesale"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/wholesale", "WHOLESALE", "wholesale");
                  }}
                  className="hover:text-[#F8F6F1]"
                >
                  Wholesale Supply
                </Link>
              </li>
              <li>
                <Link
                  href="/delivery"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/delivery", "HOME DELIVERY", "default");
                  }}
                  className="hover:text-[#F8F6F1]"
                >
                  Home Delivery
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-[#F8F6F1]">
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/about", "OUR CRAFT", "default");
                  }}
                  className="hover:text-[#F8F6F1]"
                >
                  About Stall
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/contact", "SALAMANGALAM", "default");
                  }}
                  className="hover:text-[#F8F6F1]"
                >
                  Location & Contact
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[#888888] hover:text-[#C99B55]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct WhatsApp */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-[#C99B55]">
              Direct Stall Desk
            </h3>
            <p className="mt-4 text-sm text-[#D4CFC4]">
              Confirm live daily நாட்டுக்கோழி rates, custom bulk orders, or delivery
              timings directly on WhatsApp.
            </p>
            <a
              href={buildWhatsAppUrl(
                "Hello AJ Azeem Jabbar Stall, I have an enquiry.",
                settings.whatsapp
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 bg-[#C99B55] px-4 py-2.5 text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Full-width Architectural Close */}
        <div className="mt-16 border-t border-[#F8F6F1]/10 pt-10">
          <p className="font-display text-4xl font-bold tracking-tight text-[#F8F6F1]/90 sm:text-6xl lg:text-8xl">
            AJ AZEEM JABBAR
          </p>
          <div className="mt-6 flex flex-col justify-between gap-4 text-xs text-[#888888] sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {settings.businessName}. All rights reserved.
            </p>
            <p>
              {settings.halalVerified
                ? `${settings.halalBadgeText} — Verified in stall compliance settings.`
                : "Address, delivery coverage, daily prices, and Halal compliance are controlled via stall verification."}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
