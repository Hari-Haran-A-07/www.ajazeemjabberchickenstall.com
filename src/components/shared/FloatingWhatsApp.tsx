"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingWhatsApp({
  whatsappNumber,
}: {
  whatsappNumber: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Keep admin dashboard clean without storefront chat widget
  if (pathname?.startsWith("/admin")) return null;

  const quickLinks = [
    {
      label: "Chicken Order & Cuts",
      msg: "Hello AJ Azeem Jabbar Stall, I want to order fresh chicken cuts.",
    },
    {
      label: "நாட்டுக்கோழி Daily Rate",
      msg: "Hello AJ Azeem Jabbar Stall, please share today's நாட்டுக்கோழி rate per kg.",
    },
    {
      label: "Wholesale Bulk Enquiry",
      msg: "Hello AJ Azeem Jabbar Wholesale Desk, I need bulk supply pricing.",
    },
    {
      label: "Delivery & Order Support",
      msg: "Hello AJ Azeem Jabbar Support, I have a question about home delivery in Salamangalam.",
    },
  ];

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-72 border border-[#C99B55]/35 bg-[#151515] p-4 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#F8F6F1]/10 pb-2.5">
            <div>
              <p className="text-xs font-semibold text-[#C99B55]">
                WhatsApp Stall Desk
              </p>
              <p className="text-xs text-[#888888]">{whatsappNumber}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[#888888] hover:text-[#F8F6F1]"
              aria-label="Close WhatsApp menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {quickLinks.map((item) => (
              <a
                key={item.label}
                href={buildWhatsAppUrl(item.msg, whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#080808] px-3 py-2 text-xs font-medium text-[#F8F6F1] transition hover:bg-[#C99B55] hover:text-[#080808]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 border border-[#C99B55]/50 bg-[#151515] px-4 py-3 text-xs font-semibold text-[#F8F6F1] shadow-xl transition hover:border-[#C99B55] hover:bg-[#C99B55] hover:text-[#080808]"
        aria-label="WhatsApp customer support"
      >
        <MessageCircle className="h-4 w-4 text-[#C99B55] group-hover:text-[#080808]" />
        <span>WhatsApp</span>
      </button>
    </div>
  );
}
