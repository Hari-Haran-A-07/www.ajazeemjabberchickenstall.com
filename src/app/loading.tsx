import React from "react";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-6 text-[#F8F6F1]">
      <div className="h-[2px] w-28 animate-pulse bg-[#C99B55]" />
      <p className="font-display mt-5 text-xl font-bold tracking-tight">
        AJ AZEEM JABBAR
      </p>
      <p className="mt-2 text-xs tracking-[0.16em] text-[#888888]">
        PREPARING FRESH CUTS...
      </p>
    </div>
  );
}
