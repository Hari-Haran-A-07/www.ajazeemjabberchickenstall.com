import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@ajazeemjabbar.in";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "AzeemAdmin@2026";

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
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
        "Halal compliance notice appears only after formal verification is confirmed in Admin Settings.",
      heroHeadline: "FRESH MEAT. HONEST QUALITY. TRUSTED SERVICE.",
      heroSubheadline:
        "Your trusted destination for quality chicken and traditional நாட்டுக்கோழி.",
      aboutStory:
        "Operating from Balaji Nagar in Salamangalam, Tamil Nadu, AJ Azeem Jabbar Chicken Mutton Stall prepares daily-sourced chicken, traditional நாட்டுக்கோழி, and custom butcher cuts for home kitchens, hotels, caterers, and bulk buyers.",
      upiId: "",
      upiMerchantName: "AJ Azeem Jabbar Stall",
      codEnabled: true,
      upiEnabled: true,
      gatewayEnabled: false,
      ga4MeasurementId: "",
    },
  });

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Stall Administrator",
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  const products = [
    {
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
        { id: "curry-skinless", label: "Curry Cut (Skinless)", tamilLabel: "குழம்பு வெட்டு (தோல் நீக்கியது)", extraPerKg: 0 },
        { id: "curry-skin", label: "Curry Cut (With Skin)", tamilLabel: "குழம்பு வெட்டு (தோலுடன்)", extraPerKg: 0 },
        { id: "whole-dressed", label: "Whole Chicken (Cleaned)", tamilLabel: "முழு கோழி", extraPerKg: 0 },
        { id: "biryani-cut", label: "Biryani Medium Cut", tamilLabel: "பிரியாணி வெட்டு", extraPerKg: 0 },
        { id: "custom-cut", label: "Custom Butcher Cut", tamilLabel: "விருப்ப வெட்டு", extraPerKg: 0 },
      ]),
      weightOptionsJson: JSON.stringify([0.5, 1, 1.5, 2, 5]),
      sortOrder: 1,
    },
    {
      slug: "chicken-boneless-fillet",
      name: "Fresh Chicken — Boneless & Fillets",
      tamilName: "எலும்பில்லாத கோழி இறைச்சி",
      category: "CHICKEN",
      description:
        "Hand-trimmed boneless breast fillets, kebab cubes, and stir-fry strips prepared to order from the day's fresh batch. Rate controlled from the stall dashboard.",
      tamilDescription: "எலும்பில்லாத கோழி துண்டுகள் மற்றும் ஃபில்லெட்கள்.",
      pricePerKg: 200,
      stockKg: 45,
      lowStockThreshold: 10,
      isAvailable: true,
      isFeatured: true,
      imageUrl: "/images/chicken-cuts-detail.jpg",
      prepStylesJson: JSON.stringify([
        { id: "boneless-cubes", label: "Boneless Curry / Kebab Cubes", tamilLabel: "எலும்பில்லாத துண்டுகள்", extraPerKg: 0 },
        { id: "breast-fillet", label: "Whole Breast Fillet", tamilLabel: "மார்பு ஃபில்லெட்", extraPerKg: 0 },
        { id: "tikka-strips", label: "Tikka / Fry Strips", tamilLabel: "டிக்கா துண்டுகள்", extraPerKg: 0 },
      ]),
      weightOptionsJson: JSON.stringify([0.5, 1, 1.5, 2]),
      sortOrder: 2,
    },
    {
      slug: "chicken-drumsticks-prep",
      name: "Fresh Chicken — Drumsticks & Special Cuts",
      tamilName: "கோழி கால் & சிறப்பு வெட்டு",
      category: "CHICKEN",
      description:
        "Whole chicken drumsticks, tandoori leg quarters, and wing cuts dressed fresh to order for home kitchens and catering kitchens.",
      tamilDescription: "தந்தூரி, லாலிபாப் மற்றும் சிறப்பு கோழி துண்டுகள்.",
      pricePerKg: 200,
      stockKg: 40,
      lowStockThreshold: 10,
      isAvailable: true,
      isFeatured: false,
      imageUrl: "/images/prep-process-board.jpg",
      prepStylesJson: JSON.stringify([
        { id: "drumsticks", label: "Whole Drumsticks", tamilLabel: "முழு லெக் பீஸ்", extraPerKg: 0 },
        { id: "tandoori-halves", label: "Tandoori Quarter / Half Cuts", tamilLabel: "தந்தூரி வெட்டு", extraPerKg: 0 },
        { id: "lollipop", label: "Lollipop Prep", tamilLabel: "லாலிபாப் வெட்டு", extraPerKg: 0 },
      ]),
      weightOptionsJson: JSON.stringify([0.5, 1, 1.5, 2]),
      sortOrder: 3,
    },
    {
      slug: "nattukozhi-traditional",
      name: "Traditional Country Chicken (நாட்டுக்கோழி)",
      tamilName: "பாரம்பரிய நாட்டுக்கோழி",
      category: "NATTUKOZHI",
      description:
        "Authentic Tamil Nadu country chicken prepared in traditional style with turmeric wash or flame singeing upon request. Daily pricing is managed exclusively through the stall admin desk.",
      tamilDescription:
        "பாரம்பரிய முறையில் வளர்க்கப்பட்ட உண்மையான நாட்டுக்கோழி. தினசரி விலை நிர்வாகத்தால் நிர்ணயிக்கப்படும்.",
      pricePerKg: null,
      stockKg: 35,
      lowStockThreshold: 8,
      isAvailable: true,
      isFeatured: true,
      imageUrl: "/images/nattukozhi-hero.jpg",
      prepStylesJson: JSON.stringify([
        { id: "nk-curry", label: "Traditional Curry Cut (குழம்பு வெட்டு)", tamilLabel: "குழம்பு வெட்டு", extraPerKg: 0 },
        { id: "nk-singed", label: "Flame-Singed & Turmeric Washed (நெருப்பில் வாட்டியது)", tamilLabel: "நெருப்பில் வாட்டி மஞ்சள் தடவியது", extraPerKg: 0 },
        { id: "nk-whole", label: "Whole Dressed Country Chicken (முழு நாட்டுக்கோழி)", tamilLabel: "முழு நாட்டுக்கோழி", extraPerKg: 0 },
      ]),
      weightOptionsJson: JSON.stringify([1, 1.5, 2, 3]),
      sortOrder: 4,
    },
    {
      slug: "nattukozhi-whole-family",
      name: "நாட்டுக்கோழி — Whole Bird & Rasam Cut",
      tamilName: "முழு நாட்டுக்கோழி & ரசம் வெட்டு",
      category: "NATTUKOZHI",
      description:
        "Selected country chicken tailored for traditional Tamil Nadu kulambu, chukka, or country-chicken rasam preparation. Confirm daily stall rate or order live when admin rate is active.",
      tamilDescription:
        "நாட்டுக்கோழி ரசம், சுக்கா மற்றும் பாரம்பரிய குழம்புக்கு ஏற்ற சிறப்பு வெட்டு.",
      pricePerKg: null,
      stockKg: 25,
      lowStockThreshold: 5,
      isAvailable: true,
      isFeatured: false,
      imageUrl: "/images/nattukozhi-whole.jpg",
      prepStylesJson: JSON.stringify([
        { id: "nk-rasam", label: "Bone-In Rasam / Soup Cut", tamilLabel: "ரசம் & சூப் வெட்டு", extraPerKg: 0 },
        { id: "nk-chukka", label: "Small Chukka Cut", tamilLabel: "சுக்கா சிறிய வெட்டு", extraPerKg: 0 },
        { id: "nk-custom", label: "Custom Traditional Prep", tamilLabel: "விருப்பத் தயாரிப்பு", extraPerKg: 0 },
      ]),
      weightOptionsJson: JSON.stringify([0.5, 1, 1.5, 2]),
      sortOrder: 5,
    },
    {
      slug: "fresh-mutton-cuts",
      name: "Fresh Mutton / Goat Cuts",
      tamilName: "புதிய ஆட்டு இறைச்சி",
      category: "MUTTON",
      description:
        "Fresh goat curry cuts, biryani pieces, and chops prepared at our Balaji Nagar stall. Daily stall rate controlled through the administrator dashboard.",
      tamilDescription:
        "சாலமங்கலம் பாலாஜி நகர் கடையில் தினசரி வெட்டப்படும் புதிய ஆட்டு இறைச்சி.",
      pricePerKg: null,
      stockKg: 30,
      lowStockThreshold: 8,
      isAvailable: true,
      isFeatured: true,
      imageUrl: "/images/mutton-cuts-hero.jpg",
      prepStylesJson: JSON.stringify([
        { id: "mutton-curry", label: "Curry Cut (Bone-In)", tamilLabel: "குழம்பு வெட்டு", extraPerKg: 0 },
        { id: "mutton-biryani", label: "Biryani Medium Pieces", tamilLabel: "பிரியாணி துண்டுகள்", extraPerKg: 0 },
        { id: "mutton-chops", label: "Ribs & Chops", tamilLabel: "நெஞ்சு எலும்பு & சாப்ஸ்", extraPerKg: 0 },
      ]),
      weightOptionsJson: JSON.stringify([0.5, 1, 1.5, 2]),
      sortOrder: 6,
    },
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {},
      create: prod,
    });
  }

  // Seed enquiry-quantity wholesale tiers (unpriced until admin configures live rates)
  const existingTiers = await prisma.wholesaleTier.count();
  if (existingTiers === 0) {
    await prisma.wholesaleTier.createMany({
      data: [
        {
          category: "CHICKEN",
          minKg: 10,
          pricePerKg: null,
          discountPercent: null,
          deliveryCharge: 0,
          bulkOfferLabel: "10 kg Catering & Kitchen Batch",
          specialCustomerNote: "Enquiry bracket — confirm daily rate with admin.",
          isActive: true,
        },
        {
          category: "CHICKEN",
          minKg: 25,
          pricePerKg: null,
          discountPercent: null,
          deliveryCharge: 0,
          bulkOfferLabel: "25 kg Restaurant & Mess Supply",
          specialCustomerNote: "Enquiry bracket — confirm daily rate with admin.",
          isActive: true,
        },
        {
          category: "CHICKEN",
          minKg: 50,
          pricePerKg: null,
          discountPercent: null,
          deliveryCharge: 0,
          bulkOfferLabel: "50 kg Event & Banquet Batch",
          specialCustomerNote: "Enquiry bracket — confirm daily rate with admin.",
          isActive: true,
        },
        {
          category: "CHICKEN",
          minKg: 100,
          pricePerKg: null,
          discountPercent: null,
          deliveryCharge: 0,
          bulkOfferLabel: "100 kg Commercial Wholesale",
          specialCustomerNote: "Enquiry bracket — confirm daily rate with admin.",
          isActive: true,
        },
        {
          category: "CHICKEN",
          minKg: 200,
          pricePerKg: null,
          discountPercent: null,
          deliveryCharge: 0,
          bulkOfferLabel: "200 kg Bulk Contract Supply",
          specialCustomerNote: "Enquiry bracket — confirm daily rate with admin.",
          isActive: true,
        },
      ],
    });
  }

  await prisma.deliveryZone.upsert({
    where: { pinCode: "601301" },
    update: {},
    create: {
      pinCode: "601301",
      areaName: "Salamangalam & Balaji Nagar",
      deliveryCharge: 30,
      freeAboveAmount: 1000,
      estimatedWindow: "Same-day dispatch during stall hours",
      isServiceable: true,
    },
  });

  const existingSlots = await prisma.deliverySlot.count();
  if (existingSlots === 0) {
    await prisma.deliverySlot.createMany({
      data: [
        {
          label: "Morning Dispatch",
          timeRange: "7:30 AM – 10:30 AM",
          cutoffNote: "Subject to stall confirmation",
          maxOrders: 30,
          sortOrder: 1,
          isActive: true,
        },
        {
          label: "Midday Dispatch",
          timeRange: "11:30 AM – 2:30 PM",
          cutoffNote: "Subject to stall confirmation",
          maxOrders: 25,
          sortOrder: 2,
          isActive: true,
        },
        {
          label: "Evening Dispatch",
          timeRange: "4:30 PM – 8:00 PM",
          cutoffNote: "Orders placed before 7:15 PM",
          maxOrders: 30,
          sortOrder: 3,
          isActive: true,
        },
        {
          label: "Sunday Early Batch",
          timeRange: "6:30 AM – 9:30 AM",
          cutoffNote: "Sunday early opening hours",
          maxOrders: 40,
          sortOrder: 4,
          isActive: true,
        },
      ],
    });
  }

  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "Where is AJ Azeem Jabbar Chicken Mutton Stall located and what are the opening hours?",
          tamilQuestion: "கடை எங்கு உள்ளது மற்றும் திறக்கும் நேரம் என்ன?",
          answer:
            "Our stall is at Road, Balaji Nagar, Salamangalam, Tamil Nadu 601301. We are open Monday–Saturday from 7:00 AM to 8:30 PM, and on Sunday from 6:00 AM to 8:30 PM.",
          sortOrder: 1,
          isActive: true,
        },
        {
          question: "How is நாட்டுக்கோழி (Country Chicken) priced?",
          tamilQuestion: "நாட்டுக்கோழி விலை எவ்வாறு நிர்ணயிக்கப்படுகிறது?",
          answer:
            "Country chicken rates vary with daily farm sourcing and weight. Whenever a live daily rate is published in our administrator dashboard, it appears directly on the product page for instant checkout; otherwise, you can request today's rate in one tap via WhatsApp (+91 96008 91616).",
          sortOrder: 2,
          isActive: true,
        },
        {
          question: "Can I order custom cuts such as skinless curry cut, biryani pieces, or boneless?",
          tamilQuestion: "குழம்பு வெட்டு, பிரியாணி துண்டுகள் அல்லது எலும்பில்லாத கறி கிடைக்குமா?",
          answer:
            "Yes. Every product page lets you pick your preparation style—whole dressed, skinless curry cut, with-skin curry cut, biryani medium pieces, boneless cubes, or custom instructions—before adding to cart.",
          sortOrder: 3,
          isActive: true,
        },
        {
          question: "How do wholesale and bulk event orders work?",
          tamilQuestion: "ஹோட்டல் மற்றும் நிகழ்ச்சிகளுக்கு மொத்த ஆர்டர் செய்வது எப்படி?",
          answer:
            "Visit the Wholesale page to pick a category and enquiry quantity (10 kg, 25 kg, 50 kg, 100 kg, 200 kg, or custom weight). If our admin has active wholesale tier pricing configured, the estimate updates immediately; otherwise your enquiry goes directly to the stall desk and WhatsApp.",
          sortOrder: 4,
          isActive: true,
        },
        {
          question: "Which payment methods are accepted for home delivery?",
          tamilQuestion: "வீட்டு டெலிவரிக்கு என்னென்ன கட்டண முறைகள் உள்ளன?",
          answer:
            "Cash on Delivery and UPI reference submission are available depending on current admin settings. Online gateway payments activate only once verified merchant gateway keys are connected.",
          sortOrder: 5,
          isActive: true,
        },
      ],
    });
  }

  console.log("Seed completed cleanly for AJ Azeem Jabbar Chicken Mutton Stall.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
