import type { Metadata } from "next";
import { Space_Grotesk, Inter, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { CartProvider } from "@/components/providers/CartContext";
import { TransitionProvider } from "@/components/providers/TransitionContext";
import { CinematicIntroOverlay } from "@/components/cinematic/CinematicIntroOverlay";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { FloatingWhatsApp } from "@/components/shared/FloatingWhatsApp";
import { Ga4ConsentScript } from "@/components/shared/Ga4ConsentScript";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-tamil",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let settings = null;
  try {
    settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  } catch {
    settings = null;
  }
  const title =
    settings?.businessName || "AJ AZEEM JABBAR CHICKEN MUTTON STALL";
  const description =
    settings?.heroSubheadline ||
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
  let settings = null;
  try {
    settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  } catch {
    settings = null;
  }

  const halalVerified = Boolean(settings?.halalVerified);
  const halalBadgeText = settings?.halalBadgeText || "100% HALAL";
  const whatsapp = settings?.whatsapp || "+91 96008 91616";
  const ga4Id = settings?.ga4MeasurementId || "";

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "Butcher",
    name: settings?.businessName || "AJ AZEEM JABBAR CHICKEN MUTTON STALL",
    telephone: settings?.phone || "+91 96008 91616",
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
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${notoTamil.variable}`}
    >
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
