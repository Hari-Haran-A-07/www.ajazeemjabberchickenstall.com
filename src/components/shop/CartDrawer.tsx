"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/components/providers/CartContext";
import { formatInr, formatWeight } from "@/lib/format";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    subtotal,
    totalKg,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-[90] bg-black/75"
          />

          <motion.aside
            key="cart-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-[100] flex w-full max-w-md flex-col border-l border-[#F8F6F1]/15 bg-[#080808] text-[#F8F6F1]"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Cart"
          >
            <div className="flex items-center justify-between border-b border-[#F8F6F1]/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#C99B55]" />
                <h2 className="font-display text-lg font-bold">Your Meat Order</h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="p-1.5 text-[#888888] transition hover:text-[#F8F6F1]"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-xl font-semibold text-[#F8F6F1]">
                    Your order tray is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#888888]">
                    Select your preferred chicken cut, weight, and preparation
                    style to start a home delivery order.
                  </p>
                  <div className="mt-6 flex gap-3">
                    <Link
                      href="/chicken"
                      onClick={closeDrawer}
                      className="bg-[#C99B55] px-4 py-2 text-xs font-semibold text-[#080808]"
                    >
                      Explore Chicken
                    </Link>
                    <Link
                      href="/nattukozhi"
                      onClick={closeDrawer}
                      className="border border-[#F8F6F1]/25 px-4 py-2 font-tamil text-xs text-[#F8F6F1]"
                    >
                      நாட்டுக்கோழி
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => {
                    const lineTotal = Math.round(
                      item.pricePerKg * item.weightKg * item.quantity
                    );
                    return (
                      <li
                        key={item.key}
                        className="flex gap-4 bg-[#151515] p-4"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-20 w-20 shrink-0 object-cover"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#F8F6F1]">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => removeItem(item.key)}
                                className="text-[#888888] transition hover:text-red-400"
                                aria-label={`Remove ${item.name}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="mt-1 text-xs text-[#C99B55]">
                              {item.prepStyle} · {formatWeight(item.weightKg)}
                            </p>
                            <p className="mt-0.5 text-xs text-[#888888] tabular-nums">
                              {formatInr(item.pricePerKg)} / kg
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-[#F8F6F1]/20 bg-[#080808]">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, -1)}
                                className="px-2.5 py-1 text-[#F8F6F1] hover:text-[#C99B55]"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="px-3 text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, 1)}
                                className="px-2.5 py-1 text-[#F8F6F1] hover:text-[#C99B55]"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold text-[#F8F6F1] tabular-nums">
                              {formatInr(lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#F8F6F1]/10 bg-[#151515] px-6 py-5">
                <div className="flex items-center justify-between text-xs text-[#D4CFC4]">
                  <span>Total Weight</span>
                  <span className="tabular-nums">{totalKg.toFixed(1)} kg</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-base font-semibold text-[#F8F6F1]">
                  <span>Estimated Subtotal</span>
                  <span className="text-[#C99B55] tabular-nums">
                    {formatInr(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#888888]">
                  Delivery fee calculated by PIN code at checkout.
                </p>

                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="mt-4 flex w-full items-center justify-center gap-2 bg-[#C99B55] px-5 py-3.5 text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
