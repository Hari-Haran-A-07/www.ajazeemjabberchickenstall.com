"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-[#F8F6F1]">
      <div className="w-full max-w-lg border border-[#F8F6F1]/15 bg-[#151515] p-8 sm:p-10">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C99B55]">
          Service Interruption
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold">
          Unable to load this screen right now
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#D4CFC4]">
          {error.message ||
            "An unexpected request error occurred. You can retry loading the page or return to the storefront."}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808] transition hover:bg-[#D9AC66]"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="border border-[#F8F6F1]/25 px-5 py-3 text-xs font-semibold text-[#F8F6F1] transition hover:border-[#C99B55]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
