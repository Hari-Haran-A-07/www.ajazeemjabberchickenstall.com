"use client";

import React, { useState } from "react";
import { MapPin, Phone, Clock, MessageCircle, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer, type FooterSettings } from "@/components/layout/Footer";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function ContactClient({ settings }: { settings: FooterSettings }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("General Stall Enquiry");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, topic, message }),
    });
    if (res.ok) {
      setSent(true);
      setName("");
      setPhone("");
      setMessage("");
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#F8F6F1]">
      <Navbar variant="dark" />

      <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C99B55]">
          Salamangalam, Tamil Nadu 601301
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold sm:text-6xl">
          Location & Contact
        </h1>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 bg-[#151515] p-8 lg:col-span-5">
            <h2 className="font-display text-2xl font-bold">
              {settings.businessName}
            </h2>
            <div className="space-y-4 text-sm text-[#D4CFC4]">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C99B55]" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#C99B55]" />
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C99B55]" />
                <span>
                  {settings.hoursWeekday}
                  <br />
                  {settings.hoursSunday}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <a
                href={buildWhatsAppUrl(
                  "Hello AJ Azeem Jabbar Stall, I have a question.",
                  settings.whatsapp
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Desk</span>
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Balaji+Nagar+Salamangalam+Tamil+Nadu+601301"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#F8F6F1]/25 px-5 py-3 text-xs font-semibold text-[#F8F6F1]"
              >
                Open Google Maps
              </a>
            </div>
          </div>

          <div className="bg-[#151515] p-8 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold">
              Write to Our Stall Desk
            </h2>
            {sent ? (
              <div className="mt-6 flex items-center gap-3 bg-[#080808] p-6 text-sm text-[#C99B55]">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>
                  Thank you—your message has been saved for the Salamangalam
                  desk team.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name *"
                    className="bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Mobile Number *"
                    className="bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                  />
                </div>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none"
                >
                  <option>General Stall Enquiry</option>
                  <option>Retail Cut Availability</option>
                  <option>நாட்டுக்கோழி Daily Rate</option>
                  <option>Wholesale Bulk Supply</option>
                  <option>Home Delivery Zone</option>
                </select>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Your message or enquiry..."
                  className="w-full bg-[#080808] px-4 py-3 text-sm text-[#F8F6F1] outline-none focus:ring-1 focus:ring-[#C99B55]"
                />
                <button
                  type="submit"
                  className="bg-[#C99B55] px-6 py-3.5 text-sm font-semibold text-[#080808]"
                >
                  Submit Message
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
