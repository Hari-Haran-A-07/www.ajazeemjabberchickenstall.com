import { prisma } from "@/lib/prisma";

export const DEFAULT_SETTINGS = {
  id: "default",
  businessName: "AJ AZEEM JABBAR CHICKEN MUTTON STALL",
  shortName: "AJ AZEEM JABBAR",
  tagline: "FRESHNESS. QUALITY. TRUST.",
  address: "Road, Balaji Nagar, Salamangalam, Tamil Nadu 601301, India",
  phone: "+91 96008 91616",
  whatsapp: "+91 96008 91616",
  hoursWeekday: "Monday–Saturday: 7:00 AM–8:30 PM",
  hoursSunday: "Sunday: 6:00 AM–8:30 PM",
  halalVerified: false,
  halalBadgeText: "100% HALAL",
  halalVerificationNote:
    "Halal compliance notice appears only after verification is confirmed in Admin Settings.",
  heroHeadline: "FRESH MEAT. HONEST QUALITY. TRUSTED SERVICE.",
  heroSubheadline:
    "Your trusted destination for quality chicken and traditional நாட்டுக்கோழி.",
  aboutStory:
    "Operating from Balaji Nagar in Salamangalam, Tamil Nadu, AJ Azeem Jabbar Chicken Mutton Stall prepares daily-sourced chicken, traditional நாட்டுக்கோழி, and fresh mutton cuts to order.",
  upiId: "",
  upiMerchantName: "AJ Azeem Jabbar Stall",
  codEnabled: true,
  upiEnabled: true,
  gatewayEnabled: false,
  ga4MeasurementId: "",
};

export const FALLBACK_PRODUCTS = [
  {
    id: "fallback-chicken-curry",
    slug: "chicken-curry-cut",
    name: "Fresh Chicken — Curry & Whole Cuts",
    tamilName: "புதிய கோழி — குழம்பு & முழு வெட்டு",
    category: "CHICKEN",
    description:
      "Daily-dressed fresh chicken prepared to order on our clean stainless and timber butcher block. Choose whole dressed bird, skinless curry cut, with-skin cut, or custom biryani pieces.",
    tamilDescription:
      "தினமும் புதிதாக சுத்தம் செய்யப்பட்ட கோழி இறைச்சி, உங்கள் விருப்பப்படி துண்டுகளாக வெட்டித் தரப்படும்.",
    pricePerKg: 200,
    stockKg: 120,
    lowStockThreshold: 15,
    isAvailable: true,
    isFeatured: true,
    imageUrl: "/images/chicken-prep-hero.jpg",
    prepStylesJson: JSON.stringify([
      { id: "curry-skinless", label: "Curry Cut (Skinless)", extraPerKg: 0 },
      { id: "curry-skin", label: "Curry Cut (With Skin)", extraPerKg: 0 },
      { id: "whole-dressed", label: "Whole Chicken (Cleaned)", extraPerKg: 0 },
      { id: "biryani-cut", label: "Biryani Medium Cut", extraPerKg: 0 },
    ]),
    weightOptionsJson: JSON.stringify([0.5, 1, 1.5, 2, 5]),
    sortOrder: 1,
  },
  {
    id: "fallback-chicken-boneless",
    slug: "chicken-boneless-fillet",
    name: "Fresh Chicken — Boneless & Fillets",
    tamilName: "எலும்பில்லாத கோழி இறைச்சி",
    category: "CHICKEN",
    description:
      "Hand-trimmed boneless breast fillets, kebab cubes, and stir-fry strips prepared to order from the day's fresh batch.",
    tamilDescription: "எலும்பில்லாத கோழி துண்டுகள் மற்றும் ஃபில்லெட்கள்.",
    pricePerKg: 200,
    stockKg: 45,
    lowStockThreshold: 10,
    isAvailable: true,
    isFeatured: true,
    imageUrl: "/images/chicken-cuts-detail.jpg",
    prepStylesJson: JSON.stringify([
      { id: "boneless-cubes", label: "Boneless Curry / Kebab Cubes", extraPerKg: 0 },
      { id: "breast-fillet", label: "Whole Breast Fillet", extraPerKg: 0 },
    ]),
    weightOptionsJson: JSON.stringify([0.5, 1, 1.5, 2]),
    sortOrder: 2,
  },
  {
    id: "fallback-nattukozhi",
    slug: "nattukozhi-traditional",
    name: "Traditional Country Chicken (நாட்டுக்கோழி)",
    tamilName: "பாரம்பரிய நாட்டுக்கோழி",
    category: "NATTUKOZHI",
    description:
      "Authentic Tamil Nadu country chicken prepared in traditional style with turmeric wash or flame singeing upon request. Daily pricing is managed exclusively through the stall admin desk.",
    tamilDescription:
      "பாரம்பரிய முறையில் வளர்க்கப்பட்ட உண்மையான நாட்டுக்கோழி.",
    pricePerKg: null,
    stockKg: 35,
    lowStockThreshold: 8,
    isAvailable: true,
    isFeatured: true,
    imageUrl: "/images/nattukozhi-hero.jpg",
    prepStylesJson: JSON.stringify([
      { id: "nk-curry", label: "Traditional Curry Cut (குழம்பு வெட்டு)", extraPerKg: 0 },
      { id: "nk-singed", label: "Flame-Singed & Turmeric Washed", extraPerKg: 0 },
      { id: "nk-whole", label: "Whole Dressed Country Chicken", extraPerKg: 0 },
    ]),
    weightOptionsJson: JSON.stringify([1, 1.5, 2, 3]),
    sortOrder: 4,
  },
];

export const FALLBACK_ZONES: {
  id: string;
  pinCode: string;
  areaName: string;
  deliveryCharge: number;
  freeAboveAmount: number | null;
  estimatedWindow: string;
  isServiceable: boolean;
}[] = [
  {
    id: "fallback-601301",
    pinCode: "601301",
    areaName: "Salamangalam & Balaji Nagar",
    deliveryCharge: 30,
    freeAboveAmount: 1000,
    estimatedWindow: "Same-day dispatch during stall hours",
    isServiceable: true,
  },
];

export const FALLBACK_SLOTS = [
  {
    id: "slot-1",
    label: "Morning Dispatch",
    timeRange: "7:30 AM – 10:30 AM",
    cutoffNote: "Subject to stall confirmation",
    maxOrders: 30,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "slot-2",
    label: "Evening Dispatch",
    timeRange: "4:30 PM – 8:00 PM",
    cutoffNote: "Orders placed before 7:15 PM",
    maxOrders: 30,
    isActive: true,
    sortOrder: 2,
  },
];

export const FALLBACK_FAQS = [
  {
    id: "faq-1",
    question: "Where is AJ Azeem Jabbar Chicken Mutton Stall located and what are the opening hours?",
    tamilQuestion: "கடை எங்கு உள்ளது மற்றும் திறக்கும் நேரம் என்ன?",
    answer:
      "Our stall is at Road, Balaji Nagar, Salamangalam, Tamil Nadu 601301. We are open Monday–Saturday from 7:00 AM to 8:30 PM, and on Sunday from 6:00 AM to 8:30 PM.",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "faq-2",
    question: "How is நாட்டுக்கோழி (Country Chicken) priced?",
    tamilQuestion: "நாட்டுக்கோழி விலை எவ்வாறு நிர்ணயிக்கப்படுகிறது?",
    answer:
      "Country chicken rates vary with daily farm sourcing and weight. Whenever a live daily rate is published in our administrator dashboard, it appears directly on the product page; otherwise, request today's rate via WhatsApp (+91 96008 91616).",
    sortOrder: 2,
    isActive: true,
  },
];

export async function getSiteSettings() {
  try {
    const s = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    return s ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getProductsSafe(where?: Record<string, unknown>) {
  try {
    return await prisma.product.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    });
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

export async function getFaqsSafe() {
  try {
    return await prisma.faqItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
  } catch {
    return FALLBACK_FAQS;
  }
}

export async function getApprovedReviewsSafe() {
  try {
    return await prisma.customerReview.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 6,
    });
  } catch {
    return [];
  }
}

export async function getDeliveryZonesSafe() {
  try {
    return await prisma.deliveryZone.findMany({
      where: { isServiceable: true },
      orderBy: { pinCode: "asc" },
    });
  } catch {
    return FALLBACK_ZONES;
  }
}

export async function getDeliverySlotsSafe() {
  try {
    return await prisma.deliverySlot.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return FALLBACK_SLOTS;
  }
}

export async function getWholesaleTiersSafe() {
  try {
    return await prisma.wholesaleTier.findMany({
      where: { isActive: true },
      orderBy: [{ category: "asc" }, { minKg: "asc" }],
    });
  } catch {
    return [];
  }
}
