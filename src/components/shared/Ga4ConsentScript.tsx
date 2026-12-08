"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";

export function Ga4ConsentScript({ measurementId }: { measurementId: string }) {
  const [consented, setConsented] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);

  useEffect(() => {
    if (!measurementId) return;
    const saved = localStorage.getItem("aj_analytics_consent");
    if (saved === "granted") {
      setConsented(true);
    } else if (!saved) {
      setBannerVisible(true);
    }
  }, [measurementId]);

  if (!measurementId) return null;

  return (
    <>
      {consented && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
              measurementId
            )}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${measurementId}');
            `}
          </Script>
        </>
      )}

      {bannerVisible && (
        <div className="fixed bottom-5 left-5 z-40 max-w-sm border border-[#F8F6F1]/15 bg-[#151515] p-4 text-xs text-[#D4CFC4]">
          <p>
            We use optional analytics cookies only with your permission to measure
            storefront orders.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                localStorage.setItem("aj_analytics_consent", "granted");
                setConsented(true);
                setBannerVisible(false);
              }}
              className="bg-[#C99B55] px-3 py-1.5 font-semibold text-[#080808]"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem("aj_analytics_consent", "denied");
                setBannerVisible(false);
              }}
              className="border border-[#F8F6F1]/20 px-3 py-1.5 text-[#F8F6F1]"
            >
              Decline
            </button>
          </div>
        </div>
      )}
    </>
  );
}
