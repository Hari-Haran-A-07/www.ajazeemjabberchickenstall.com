import type { Metadata } from "next";
import "./globals.css";
import { getSiteSettings } from "@/lib/store-data";
import { CartProvider } from "@/components/providers/CartContext";
import { TransitionProvider } from "@/components/providers/TransitionContext";
import { CinematicIntroOverlay } from "@/components/cinematic/CinematicIntroOverlay";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { FloatingWhatsApp } from "@/components/shared/FloatingWhatsApp";
import { Ga4ConsentScript } from "@/components/shared/Ga4ConsentScript";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.businessName;
  const description =
    settings.heroSubheadline ||
    "Fresh Chicken, Traditional நாட்டுக்கோழி, Wholesale Poultry & Mutton Supply in Salamangalam, Tamil Nadu 601301.";

  return {
    title: {
      default: `${title} — Salamangalam`,
      template: `%s | AJ AZEEM JABBAR`,
    },
    description,
    keywords: [
      "AJ Azeem Jabbar",
      "Chicken Mutton Stall Salamangalam",
      "Fresh Chicken Salamangalam 601301",
      "Nattukozhi Tamil Nadu",
      "நாட்டுக்கோழி Salamangalam",
      "Wholesale Chicken Supply Salamangalam",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_IN",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  const halalVerified = Boolean(settings.halalVerified);
  const halalBadgeText = settings.halalBadgeText || "100% HALAL";
  const whatsapp = settings.whatsapp || "+91 96008 91616";
  const ga4Id = settings.ga4MeasurementId || "";

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "Butcher",
    name: settings.businessName,
    telephone: settings.phone || "+91 96008 91616",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Road, Balaji Nagar",
      addressLocality: "Salamangalam",
      addressRegion: "Tamil Nadu",
      postalCode: "601301",
      addressCountry: "IN",
    },
    openingHours: ["Mo-Sa 07:00-20:30", "Su 06:00-20:30"],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body className="bg-[#080808] text-[#F8F6F1] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <CartProvider>
          <TransitionProvider
            halalVerified={halalVerified}
            halalBadgeText={halalBadgeText}
          >
            <CinematicIntroOverlay
              halalVerified={halalVerified}
              halalBadgeText={halalBadgeText}
            />
            {children}
            <CartDrawer />
            <FloatingWhatsApp whatsappNumber={whatsapp} />
            <Ga4ConsentScript measurementId={ga4Id} />
          </TransitionProvider>
        </CartProvider>
      </body>
    </html>
  );
}
