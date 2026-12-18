import React from "react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-[#F8F6F1]">
      <div className="w-full max-w-xl bg-[#151515] p-8 sm:p-12">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C99B55]">
          404 · Page Not Found
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold sm:text-5xl">
          This counter could not be found
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#D4CFC4]">
          Explore our live Chicken cuts, traditional{" "}
          <span className="font-tamil text-[#C99B55]">நாட்டுக்கோழி</span>, or
          submit a wholesale enquiry for Salamangalam.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="bg-[#C99B55] px-5 py-3 text-xs font-semibold text-[#080808]"
          >
            Home
          </Link>
          <Link
            href="/chicken"
            className="border border-[#F8F6F1]/25 px-5 py-3 text-xs font-semibold text-[#F8F6F1]"
          >
            Chicken Store
          </Link>
          <Link
            href="/nattukozhi"
            className="bg-[#392417] px-5 py-3 font-tamil text-xs font-semibold text-[#F8F6F1]"
          >
            நாட்டுக்கோழி
          </Link>
        </div>
      </div>
    </div>
  );
}
