"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Minus,
  ShoppingBag,
  MessageCircle,
  Info,
  X,
  ArrowRight,
} from "lucide-react";
import { useCart } from "@/components/providers/CartContext";
import {
  formatInr,
  formatWeight,
  safeParsePrepStyles,
  safeParseWeights,
} from "@/lib/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export interface ProductRecord {
  id: string;
  slug: string;
  name: string;
  tamilName: string;
  category: string;
  description: string;
  tamilDescription: string;
  pricePerKg: number | null;
  stockKg: number;
  isAvailable: boolean;
  imageUrl: string;
  prepStylesJson: string;
  weightOptionsJson: string;
}

export function ProductConfigCard({
  product,
  whatsappNumber,
  theme = "chicken",
}: {
  product: ProductRecord;
  whatsappNumber: string;
  theme?: "chicken" | "nattukozhi" | "mutton";
}) {
  const router = useRouter();
  const { addItem } = useCart();

  const prepStyles = safeParsePrepStyles(product.prepStylesJson);
  const weightOptions = safeParseWeights(product.weightOptionsJson);

  const [selectedWeight, setSelectedWeight] = useState<number>(
    weightOptions[1] ?? weightOptions[0] ?? 1
  );
  const [selectedPrep, setSelectedPrep] = useState<string>(
    prepStyles[0]?.label ?? "Standard Cut"
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const hasConfiguredPrice =
    typeof product.pricePerKg === "number" && product.pricePerKg > 0;
  const totalKg = selectedWeight * quantity;
  const estimatedTotal = hasConfiguredPrice
    ? Math.round((product.pricePerKg as number) * totalKg)
    : null;

  const isOutOfStock = !product.isAvailable || product.stockKg < totalKg;
  const isNattukozhi = theme === "nattukozhi" || product.category === "NATTUKOZHI";

  const surfaceBg = isNattukozhi ? "bg-[#23160E]" : "bg-[#151515]";
  const innerBg = isNattukozhi ? "bg-[#160D08]" : "bg-[#080808]";

  const handleAddToCart = () => {
    if (!hasConfiguredPrice || isOutOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      tamilName: product.tamilName,
      category: product.category,
      imageUrl: product.imageUrl,
      prepStyle: selectedPrep,
      weightKg: selectedWeight,
      quantity,
      pricePerKg: product.pricePerKg as number,
    });
  };

  const handleBuyNow = () => {
    if (!hasConfiguredPrice || isOutOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      tamilName: product.tamilName,
      category: product.category,
      imageUrl: product.imageUrl,
      prepStyle: selectedPrep,
      weightKg: selectedWeight,
      quantity,
      pricePerKg: product.pricePerKg as number,
    });
    router.push("/checkout");
  };

  const waUrl = buildWhatsAppUrl(
    buildProductEnquiryMessage({
      productName: product.name,
      weightKg: selectedWeight,
      prepStyle: selectedPrep,
      quantity,
      pricePerKg: product.pricePerKg,
    }),
    whatsappNumber
  );

  return (
    <article className={`flex flex-col ${surfaceBg} text-[#F8F6F1]`}>
      {/* Product Photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080808]">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-700 hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 text-xs font-semibold ${
              product.isAvailable && product.stockKg > 0
                ? "bg-[#080808]/90 text-[#C99B55]"
                : "bg-red-950/90 text-red-200"
            }`}
          >
            {product.isAvailable && product.stockKg > 0
              ? `Available · ${product.stockKg.toFixed(0)} kg ready`
              : "Currently out of stock"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDetailsOpen((prev) => !prev)}
          className="absolute right-3 bottom-3 flex items-center gap-1.5 bg-[#080808]/85 px-3 py-1.5 text-xs text-[#F8F6F1] transition hover:bg-[#C99B55] hover:text-[#080808]"
        >
          <Info className="h-3.5 w-3.5" />
          <span>{detailsOpen ? "Close Details" : "Details"}</span>
        </button>
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-[#F8F6F1]">
              {product.name}
            </h3>
            {product.tamilName && (
              <p className="mt-1 font-tamil text-sm text-[#C99B55]">
                {product.tamilName}
              </p>
            )}
          </div>
          <div className="text-right shrink-0">
            {hasConfiguredPrice ? (
              <>
                <p className="font-display text-2xl font-bold text-[#C99B55] tabular-nums">
                  {formatInr(product.pricePerKg)}
                </p>
                <p className="text-xs text-[#888888]">per kg</p>
              </>
            ) : (
              <div className="border border-[#C99B55]/40 px-2.5 py-1 text-right">
                <p className="text-xs font-semibold text-[#C99B55]">
                  Daily Stall Rate
                </p>
                <p className="text-[11px] text-[#D4CFC4]">
                  Confirmed by Admin / Desk
                </p>
              </div>
            )}
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#D4CFC4]">
          {product.description}
        </p>

        {/* Expandable Product Details */}
        {detailsOpen && (
          <div className={`mt-4 border-l-2 border-[#C99B55] ${innerBg} p-4 text-xs text-[#D4CFC4]`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#F8F6F1]">
                Butcher Cut & Handling Notes
              </span>
              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                aria-label="Close product details"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {product.tamilDescription && (
              <p className="mt-2 font-tamil text-[#C99B55]">
                {product.tamilDescription}
              </p>
            )}
            <p className="mt-2">
              Prepared fresh to order at Road, Balaji Nagar, Salamangalam. Stock on
              hand: <strong className="tabular-nums">{product.stockKg} kg</strong>.
            </p>
          </div>
        )}

        {/* Preparation Style Selector */}
        <div className="mt-5">
          <label className="block text-xs font-medium text-[#888888]">
            Preparation Type
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {prepStyles.map((style) => {
              const active = selectedPrep === style.label;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedPrep(style.label)}
                  className={`px-3 py-1.5 text-xs transition ${
                    active
                      ? "bg-[#C99B55] font-semibold text-[#080808]"
                      : `${innerBg} text-[#D4CFC4] hover:text-[#F8F6F1]`
                  }`}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weight & Quantity Row */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#888888]">
              Select Weight
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {weightOptions.map((w) => {
                const active = selectedWeight === w;
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSelectedWeight(w)}
                    className={`px-2.5 py-1.5 text-xs tabular-nums transition ${
                      active
                        ? "bg-[#F8F6F1] font-semibold text-[#080808]"
                        : `${innerBg} text-[#D4CFC4] hover:text-[#F8F6F1]`
                    }`}
                  >
                    {formatWeight(w)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#888888]">
              Packs Quantity
            </label>
            <div className={`mt-2 flex h-9 w-32 items-center justify-between ${innerBg} px-2`}>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-1 text-[#F8F6F1] hover:text-[#C99B55]"
                aria-label="Decrease packs"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-1 text-[#F8F6F1] hover:text-[#C99B55]"
                aria-label="Increase packs"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Total & Actions */}
        <div className="mt-6 border-t border-[#F8F6F1]/10 pt-5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-[#888888]">
              Total ({formatWeight(totalKg)})
            </span>
            <span className="font-display text-2xl font-bold text-[#F8F6F1] tabular-nums">
              {estimatedTotal !== null ? formatInr(estimatedTotal) : "Rate on enquiry"}
            </span>
          </div>

          {hasConfiguredPrice ? (
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex items-center justify-center gap-2 bg-[#C99B55] px-4 py-3 text-xs font-semibold text-[#080808] transition hover:bg-[#D9AC66] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{isOutOfStock ? "Insufficient Stock" : "Add to Cart"}</span>
              </button>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-2 bg-[#F8F6F1] px-4 py-3 text-xs font-semibold text-[#080808] transition hover:bg-[#D4CFC4] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>Buy Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#C99B55] px-4 py-3 text-xs font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Confirm Today’s Rate</span>
              </a>
              <button
                type="button"
                onClick={() => router.push("/wholesale")}
                className={`flex items-center justify-center gap-2 border border-[#F8F6F1]/20 ${innerBg} px-4 py-3 text-xs font-semibold text-[#F8F6F1] transition hover:border-[#C99B55]`}
              >
                <span>Wholesale Enquiry</span>
              </button>
            </div>
          )}

          {hasConfiguredPrice && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 flex w-full items-center justify-center gap-2 py-2 text-xs text-[#D4CFC4] transition hover:text-[#C99B55]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Enquire this cut on WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
