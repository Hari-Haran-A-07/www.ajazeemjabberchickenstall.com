"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag, Volume2, VolumeX, Play } from "lucide-react";
import { useCart } from "@/components/providers/CartContext";
import { useCinematicTransition } from "@/components/providers/TransitionContext";
import { formatInr } from "@/lib/format";

const NAV_ITEMS = [
  { href: "/chicken", label: "Chicken", theme: "chicken" as const },
  { href: "/nattukozhi", label: "நாட்டுக்கோழி", theme: "nattukozhi" as const, isTamil: true },
  { href: "/wholesale", label: "Wholesale", theme: "wholesale" as const },
  { href: "/delivery", label: "Delivery", theme: "default" as const },
  { href: "/contact", label: "Contact", theme: "default" as const },
];

export function Navbar({ variant = "dark" }: { variant?: "dark" | "earth" }) {
  const pathname = usePathname();
  const { itemCount, subtotal, openDrawer } = useCart();
  const { navigateWithTransition, isMuted, toggleMute, replayIntro } =
    useCinematicTransition();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const bgClass = variant === "earth" ? "bg-[#23160E]/95" : "bg-[#080808]/95";

  const handleNavClick = (
    e: React.MouseEvent,
    href: string,
    label: string,
    theme: "default" | "chicken" | "nattukozhi" | "wholesale"
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    navigateWithTransition(href, label, theme);
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b border-[#F8F6F1]/10 ${bgClass}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-18 sm:px-8">
        {/* Wordmark */}
        <Link
          href="/"
          onClick={(e) => handleNavClick(e, "/", "AJ AZEEM JABBAR", "default")}
          className="group flex min-w-0 flex-col"
        >
          <span className="font-display truncate text-base font-bold tracking-tight text-[#F8F6F1] transition group-hover:text-[#C99B55] sm:text-xl">
            AJ AZEEM JABBAR
          </span>
          <span className="truncate text-[10px] text-[#888888] sm:text-[11px]">
            Salamangalam · Chicken & Mutton
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) =>
                  handleNavClick(e, item.href, item.label, item.theme)
                }
                className={`text-sm font-medium transition ${
                  item.isTamil ? "font-tamil" : ""
                } ${
                  active
                    ? "text-[#C99B55]"
                    : "text-[#F8F6F1]/85 hover:text-[#C99B55]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Cluster */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={replayIntro}
            title="Replay opening film"
            className="hidden items-center gap-1.5 border border-[#F8F6F1]/15 px-2.5 py-1.5 text-xs text-[#D4CFC4] transition hover:border-[#C99B55] hover:text-[#C99B55] sm:flex"
          >
            <Play className="h-3 w-3" />
            <span>Intro</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute sound effects" : "Mute sound effects"}
            className="hidden border border-[#F8F6F1]/15 p-2 text-[#D4CFC4] transition hover:border-[#C99B55] hover:text-[#C99B55] sm:flex"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#C99B55]" />
            )}
          </button>

          <button
            type="button"
            onClick={openDrawer}
            className="flex items-center gap-1.5 whitespace-nowrap bg-[#C99B55] px-2.5 py-1.5 text-xs font-semibold text-[#080808] transition hover:bg-[#D9AC66] sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="tabular-nums">Cart ({itemCount})</span>
            {subtotal > 0 && (
              <span className="hidden border-l border-[#080808]/25 pl-2 tabular-nums sm:inline">
                {formatInr(subtotal)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="border border-[#F8F6F1]/20 p-1.5 text-[#F8F6F1] lg:hidden sm:p-2"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-nav"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          id="mobile-primary-nav"
          className="border-t border-[#F8F6F1]/10 bg-[#080808] px-5 py-6 lg:hidden"
        >
          <div className="flex flex-col gap-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) =>
                  handleNavClick(e, item.href, item.label, item.theme)
                }
                className={`py-1.5 text-lg font-medium text-[#F8F6F1] ${
                  item.isTamil ? "font-tamil" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-wrap gap-3 border-t border-[#F8F6F1]/10 pt-4">
              <Link
                href="/track"
                onClick={() => setMobileOpen(false)}
                className="border border-[#F8F6F1]/20 px-4 py-2 text-xs text-[#F8F6F1]"
              >
                Track Order
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="border border-[#F8F6F1]/20 px-4 py-2 text-xs text-[#F8F6F1]"
              >
                About Stall
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  replayIntro();
                }}
                className="border border-[#C99B55]/40 px-4 py-2 text-xs text-[#C99B55]"
              >
                Watch Intro Film
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
