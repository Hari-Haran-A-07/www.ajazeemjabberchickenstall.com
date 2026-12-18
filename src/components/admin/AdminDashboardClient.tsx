"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  BadgeIndianRupee,
  Warehouse,
  ShoppingBag,
  Building2,
  Users,
  Truck,
  Tag,
  MessageSquare,
  Star,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Upload,
  Menu,
  X,
  RefreshCw,
  Download,
} from "lucide-react";
import { formatInr, ORDER_STATUS_LABELS, ORDER_STATUS_STEPS } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { buildCsvContent, downloadCsvFile } from "@/lib/csv";

type ModuleKey =
  | "overview"
  | "products"
  | "chicken-pricing"
  | "nattukozhi-pricing"
  | "inventory"
  | "retail-orders"
  | "wholesale"
  | "customers"
  | "delivery"
  | "offers"
  | "enquiries"
  | "reviews"
  | "content"
  | "analytics"
  | "settings";

const MODULES: { key: ModuleKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "products", label: "Products", icon: Package },
  { key: "chicken-pricing", label: "Chicken Pricing", icon: BadgeIndianRupee },
  { key: "nattukozhi-pricing", label: "நாட்டுக்கோழி Pricing", icon: BadgeIndianRupee },
  { key: "inventory", label: "Inventory", icon: Warehouse },
  { key: "retail-orders", label: "Retail Orders", icon: ShoppingBag },
  { key: "wholesale", label: "Wholesale Orders", icon: Building2 },
  { key: "customers", label: "Customers", icon: Users },
  { key: "delivery", label: "Delivery Zones", icon: Truck },
  { key: "offers", label: "Offers & Promos", icon: Tag },
  { key: "enquiries", label: "Enquiries", icon: MessageSquare },
  { key: "reviews", label: "Reviews", icon: Star },
  { key: "content", label: "Website Content", icon: FileText },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "settings", label: "Settings", icon: Settings },
];

interface AdminPayload {
  session: { name: string; email: string; role: string };
  settings: {
    businessName: string;
    shortName: string;
    tagline: string;
    address: string;
    phone: string;
    whatsapp: string;
    hoursWeekday: string;
    hoursSunday: string;
    halalVerified: boolean;
    halalBadgeText: string;
    halalVerificationNote: string;
    heroHeadline: string;
    heroSubheadline: string;
    aboutStory: string;
    upiId: string;
    upiMerchantName: string;
    codEnabled: boolean;
    upiEnabled: boolean;
    gatewayEnabled: boolean;
    ga4MeasurementId: string;
  };
  products: {
    id: string;
    slug: string;
    name: string;
    tamilName: string;
    category: string;
    description: string;
    tamilDescription: string;
    pricePerKg: number | null;
    stockKg: number;
    lowStockThreshold: number;
    isAvailable: boolean;
    isFeatured: boolean;
    imageUrl: string;
  }[];
  orders: {
    id: string;
    orderNumber: string;
    customerName: string;
    mobile: string;
    address: string;
    pinCode: string;
    deliverySlotLabel: string;
    paymentMethod: string;
    paymentStatus: string;
    paymentReference: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    items: {
      id: string;
      productName: string;
      prepStyle: string;
      weightKg: number;
      quantity: number;
      lineTotal: number;
    }[];
  }[];
  wholesaleEnquiries: {
    id: string;
    referenceCode: string;
    customerName: string;
    businessName: string;
    mobile: string;
    whatsapp: string;
    category: string;
    requiredKg: number;
    quotedPricePerKg: number | null;
    estimatedTotal: number | null;
    deliveryLocation: string;
    preferredDate: string;
    notes: string;
    status: string;
    adminNotes: string;
    createdAt: string;
  }[];
  wholesaleTiers: {
    id: string;
    category: string;
    minKg: number;
    pricePerKg: number | null;
    discountPercent: number | null;
    deliveryCharge: number;
    specialCustomerNote: string;
    bulkOfferLabel: string;
    validUntil: string | null;
    isActive: boolean;
  }[];
  zones: {
    id: string;
    pinCode: string;
    areaName: string;
    deliveryCharge: number;
    freeAboveAmount: number | null;
    estimatedWindow: string;
    isServiceable: boolean;
  }[];
  slots: {
    id: string;
    label: string;
    timeRange: string;
    cutoffNote: string;
    maxOrders: number;
    isActive: boolean;
  }[];
  offers: {
    id: string;
    code: string;
    title: string;
    description: string;
    discountType: string;
    discountValue: number;
    minOrderAmount: number;
    isActive: boolean;
  }[];
  enquiries: {
    id: string;
    name: string;
    phone: string;
    topic: string;
    message: string;
    status: string;
    createdAt: string;
  }[];
  reviews: {
    id: string;
    customerName: string;
    location: string;
    orderNumber: string;
    rating: number;
    comment: string;
    status: string;
    createdAt: string;
  }[];
  faqs: {
    id: string;
    question: string;
    tamilQuestion: string;
    answer: string;
    isActive: boolean;
  }[];
  customers: {
    mobile: string;
    name: string;
    pinCode: string;
    retailOrders: number;
    wholesaleEnquiries: number;
    totalSpent: number;
    lastSeenAt: string;
  }[];
  adminUsers: {
    id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
  }[];
  analytics: {
    totalOrders: number;
    activeOrders: number;
    deliveredOrders: number;
    retailRevenue: number;
    confirmedWholesaleRevenue: number;
    totalRevenue: number;
    wholesaleEnquiryCount: number;
    uniqueCustomersCount: number;
    repeatCustomersCount: number;
    addToCartCount: number;
    checkoutStartedCount: number;
    abandonedCartsEstimate: number;
    conversionRatePercent: number | null;
    productPerformance: {
      name: string;
      category: string;
      kgSold: number;
      revenue: number;
    }[];
    lowStockProducts: { id: string; name: string; stockKg: number }[];
  };
}

export function AdminDashboardClient() {
  const router = useRouter();
  const [activeModule, setActiveModule] = useState<ModuleKey>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Quick form states
  const [bulkChickenPrice, setBulkChickenPrice] = useState("200");
  const [bulkNattukozhiPrice, setBulkNattukozhiPrice] = useState("");
  const [newProdName, setNewProdName] = useState("");
  const [newProdTamil, setNewProdTamil] = useState("");
  const [newProdCat, setNewProdCat] = useState("CHICKEN");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdStock, setNewProdStock] = useState("40");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdImg, setNewProdImg] = useState("/images/chicken-prep-hero.jpg");

  // Wholesale tier form
  const [tierCat, setTierCat] = useState("CHICKEN");
  const [tierMinKg, setTierMinKg] = useState("25");
  const [tierPrice, setTierPrice] = useState("");
  const [tierDiscount, setTierDiscount] = useState("");
  const [tierDelivery, setTierDelivery] = useState("0");
  const [tierLabel, setTierLabel] = useState("");
  const [tierValidUntil, setTierValidUntil] = useState("");

  // Zone & Slot forms
  const [zonePin, setZonePin] = useState("");
  const [zoneArea, setZoneArea] = useState("");
  const [zoneFee, setZoneFee] = useState("30");
  const [zoneFree, setZoneFree] = useState("1000");

  // Offer form
  const [offerCode, setOfferCode] = useState("");
  const [offerTitle, setOfferTitle] = useState("");
  const [offerType, setOfferType] = useState("PERCENT");
  const [offerVal, setOfferVal] = useState("10");
  const [offerMin, setOfferMin] = useState("500");

  // Content & Settings form
  const [settingsDraft, setSettingsDraft] = useState<AdminPayload["settings"] | null>(
    null
  );

  // FAQ form
  const [faqQ, setFaqQ] = useState("");
  const [faqTamilQ, setFaqTamilQ] = useState("");
  const [faqA, setFaqA] = useState("");

  // New Admin user form
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPass, setStaffPass] = useState("");
  const [staffRole, setStaffRole] = useState("MANAGER");

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = (await res.json()) as AdminPayload;
      setData(json);
      setSettingsDraft(json.settings);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
  };

  const handleImageUpload = async (file: File, productId?: string) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Upload failed");
      return;
    }
    if (productId) {
      await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: json.imageUrl }),
      });
      await loadOverview();
      showToast("Product photograph updated.");
    } else {
      setNewProdImg(json.imageUrl);
      showToast("Image uploaded for new product.");
    }
  };

  const updateProductField = async (
    id: string,
    patch: Record<string, unknown>,
    message = "Saved"
  ) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadOverview();
      showToast(message);
    }
  };

  const handleBulkCategoryPrice = async (category: string, priceStr: string) => {
    const res = await fetch("/api/products/bulk-pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        pricePerKg: priceStr === "" ? null : Number(priceStr),
      }),
    });
    if (res.ok) {
      await loadOverview();
      showToast(`Updated ${category} rates.`);
    } else {
      const err = await res.json();
      showToast(err.error || "Failed to update category rate");
    }
  };

  const saveSettings = async (patch: Partial<AdminPayload["settings"]>) => {
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadOverview();
      showToast("Settings saved cleanly.");
    }
  };

  if (loading || !data || !settingsDraft) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-sm text-[#D4CFC4]">
        Loading AJ Azeem Jabbar Operations Console...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#080808] text-[#F8F6F1]">
      {/* Persistent Flat Sidebar (Desktop) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[#F8F6F1]/10 bg-[#0D0D0D] lg:flex">
        <div className="border-b border-[#F8F6F1]/10 px-5 py-5">
          <p className="font-display text-base font-bold text-[#F8F6F1]">
            AJ AZEEM JABBAR
          </p>
          <p className="mt-0.5 text-xs text-[#888888]">
            {data.session.name} · {data.session.role}
          </p>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = activeModule === mod.key;
            return (
              <button
                key={mod.key}
                type="button"
                onClick={() => setActiveModule(mod.key)}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium transition ${
                  active
                    ? "border-l-2 border-[#C99B55] bg-[#151515] text-[#F8F6F1]"
                    : "text-[#9A958B] hover:bg-[#151515]/60 hover:text-[#F8F6F1]"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#C99B55]" : ""}`} />
                <span>{mod.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[#F8F6F1]/10 p-4 text-xs">
          <Link
            href="/"
            className="block border border-[#F8F6F1]/15 px-3 py-2 text-center text-[#D4CFC4] hover:border-[#C99B55]"
          >
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 bg-[#151515] py-2 text-[#D4CFC4] hover:text-[#F8F6F1]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Operations Canvas */}
      <div className="flex flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-14 items-center justify-between border-b border-[#F8F6F1]/10 bg-[#0D0D0D] px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="border border-[#F8F6F1]/15 p-1.5 lg:hidden"
              aria-label="Toggle admin menu"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <h1 className="font-display text-lg font-bold">
              {MODULES.find((m) => m.key === activeModule)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {toast && (
              <span className="bg-[#C99B55] px-3 py-1 text-xs font-semibold text-[#080808]">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={loadOverview}
              className="flex items-center gap-1.5 border border-[#F8F6F1]/15 px-3 py-1.5 text-xs text-[#D4CFC4] hover:border-[#C99B55]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="grid grid-cols-2 gap-1 border-b border-[#F8F6F1]/10 bg-[#151515] p-3 lg:hidden">
            {MODULES.map((mod) => (
              <button
                key={mod.key}
                type="button"
                onClick={() => {
                  setActiveModule(mod.key);
                  setMobileNavOpen(false);
                }}
                className={`px-3 py-2 text-left text-xs ${
                  activeModule === mod.key
                    ? "bg-[#C99B55] font-semibold text-[#080808]"
                    : "bg-[#080808] text-[#D4CFC4]"
                }`}
              >
                {mod.label}
              </button>
            ))}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8">
          {/* 01. OVERVIEW */}
          {activeModule === "overview" && (
            <div className="space-y-8">
              <div className="grid gap-px border border-[#F8F6F1]/10 bg-[#F8F6F1]/10 sm:grid-cols-2 lg:grid-cols-4">
                <div className="bg-[#151515] p-6">
                  <p className="text-xs text-[#888888]">Recorded Total Revenue</p>
                  <p className="font-display mt-2 text-3xl font-bold text-[#C99B55] tabular-nums">
                    {formatInr(data.analytics.totalRevenue)}
                  </p>
                </div>
                <div className="bg-[#151515] p-6">
                  <p className="text-xs text-[#888888]">Retail Orders</p>
                  <p className="font-display mt-2 text-3xl font-bold text-[#F8F6F1] tabular-nums">
                    {data.analytics.totalOrders}
                  </p>
                </div>
                <div className="bg-[#151515] p-6">
                  <p className="text-xs text-[#888888]">Wholesale Enquiries</p>
                  <p className="font-display mt-2 text-3xl font-bold text-[#F8F6F1] tabular-nums">
                    {data.analytics.wholesaleEnquiryCount}
                  </p>
                </div>
                <div className="bg-[#151515] p-6">
                  <p className="text-xs text-[#888888]">Low Stock Alerts</p>
                  <p className="font-display mt-2 text-3xl font-bold text-[#F8F6F1] tabular-nums">
                    {data.analytics.lowStockProducts.length}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold">
                      Recent Retail Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveModule("retail-orders")}
                      className="text-xs text-[#C99B55] hover:underline"
                    >
                      Manage all
                    </button>
                  </div>
                  {data.orders.length === 0 ? (
                    <p className="mt-4 text-sm text-[#888888]">
                      No retail orders recorded yet. Real customer orders appear here.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-[#F8F6F1]/10 text-sm">
                      {data.orders.slice(0, 5).map((o) => (
                        <div key={o.id} className="flex items-center justify-between py-2.5">
                          <div>
                            <p className="font-semibold tabular-nums">{o.orderNumber}</p>
                            <p className="text-xs text-[#888888]">{o.customerName}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-[#C99B55] tabular-nums">
                              {formatInr(o.totalAmount)}
                            </p>
                            <p className="text-xs text-[#888888]">
                              {ORDER_STATUS_LABELS[o.status] || o.status}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold">
                      Compliance & Live Pricing Check
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveModule("settings")}
                      className="text-xs text-[#C99B55] hover:underline"
                    >
                      Open Settings
                    </button>
                  </div>
                  <ul className="mt-4 space-y-3 text-sm">
                    <li className="flex items-center justify-between border-b border-[#F8F6F1]/10 pb-2">
                      <span>Halal Verification Badge</span>
                      <span className={data.settings.halalVerified ? "text-emerald-400" : "text-amber-300"}>
                        {data.settings.halalVerified ? "Active & Verified" : "Hidden (Pending Verification)"}
                      </span>
                    </li>
                    <li className="flex items-center justify-between border-b border-[#F8F6F1]/10 pb-2">
                      <span>நாட்டுக்கோழி Live Rate</span>
                      <span className="tabular-nums">
                        {data.products.find((p) => p.category === "NATTUKOZHI")?.pricePerKg
                          ? `${formatInr(
                              data.products.find((p) => p.category === "NATTUKOZHI")?.pricePerKg
                            )}/kg`
                          : "Admin Pending (Enquiry Mode)"}
                      </span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Online Payment Gateway</span>
                      <span>
                        {data.settings.gatewayEnabled ? "Enabled" : "Disabled (COD / UPI active)"}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* 02. PRODUCT MANAGEMENT */}
          {activeModule === "products" && (
            <div className="space-y-8">
              {/* Create Product */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/products", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: newProdName,
                      tamilName: newProdTamil,
                      category: newProdCat,
                      pricePerKg: newProdPrice === "" ? null : Number(newProdPrice),
                      stockKg: Number(newProdStock),
                      description: newProdDesc,
                      imageUrl: newProdImg,
                    }),
                  });
                  if (res.ok) {
                    setNewProdName("");
                    setNewProdTamil("");
                    setNewProdPrice("");
                    setNewProdDesc("");
                    await loadOverview();
                    showToast("Product created.");
                  }
                }}
                className="border border-[#F8F6F1]/10 bg-[#151515] p-6"
              >
                <h2 className="font-display text-base font-bold">Add New Product</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <input
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="Product Name *"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  />
                  <input
                    value={newProdTamil}
                    onChange={(e) => setNewProdTamil(e.target.value)}
                    placeholder="Tamil Name (optional)"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 font-tamil text-sm"
                  />
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value)}
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  >
                    <option value="CHICKEN">CHICKEN</option>
                    <option value="NATTUKOZHI">NATTUKOZHI</option>
                    <option value="MUTTON">MUTTON</option>
                  </select>
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="Price ₹/kg (blank = enquiry)"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    placeholder="Initial Stock (kg)"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <label className="flex cursor-pointer items-center gap-2 border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-xs text-[#C99B55]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f);
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Product preparation description"
                  className="mt-3 w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="mt-3 inline-flex items-center gap-1.5 bg-[#C99B55] px-4 py-2 text-xs font-semibold text-[#080808]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Product</span>
                </button>
              </form>

              {/* Product List */}
              <div className="border border-[#F8F6F1]/10 bg-[#151515]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#F8F6F1]/10 text-xs text-[#888888]">
                    <tr>
                      <th className="p-4">Product</th>
                      <th className="p-4">Category</th>
                      <th className="p-4 text-right">Rate (₹/kg)</th>
                      <th className="p-4 text-right">Stock (kg)</th>
                      <th className="p-4">Photo</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F8F6F1]/10">
                    {data.products.map((prod) => (
                      <tr key={prod.id}>
                        <td className="p-4">
                          <p className="font-semibold">{prod.name}</p>
                          <p className="font-tamil text-xs text-[#888888]">{prod.tamilName}</p>
                        </td>
                        <td className="p-4 text-xs">{prod.category}</td>
                        <td className="p-4 text-right tabular-nums">
                          {prod.pricePerKg ? formatInr(prod.pricePerKg) : "Admin Pending"}
                        </td>
                        <td className="p-4 text-right tabular-nums">{prod.stockKg} kg</td>
                        <td className="p-4">
                          <label className="cursor-pointer text-xs text-[#C99B55] hover:underline">
                            Replace photo
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleImageUpload(f, prod.id);
                              }}
                            />
                          </label>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                updateProductField(
                                  prod.id,
                                  { isAvailable: !prod.isAvailable },
                                  "Availability toggled"
                                )
                              }
                              className={`px-2.5 py-1 text-xs ${
                                prod.isAvailable
                                  ? "bg-emerald-950 text-emerald-300"
                                  : "bg-[#080808] text-[#888888]"
                              }`}
                            >
                              {prod.isAvailable ? "Active" : "Hidden"}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/products/${prod.id}`, {
                                  method: "DELETE",
                                });
                                await loadOverview();
                                showToast("Product deleted.");
                              }}
                              className="text-[#888888] hover:text-red-400"
                              aria-label="Delete product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 03. CHICKEN PRICING */}
          {activeModule === "chicken-pricing" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end gap-4 border border-[#F8F6F1]/10 bg-[#151515] p-6">
                <div>
                  <label className="block text-xs text-[#888888]">
                    Apply Uniform Chicken Rate (₹ / kg)
                  </label>
                  <input
                    type="number"
                    value={bulkChickenPrice}
                    onChange={(e) => setBulkChickenPrice(e.target.value)}
                    className="mt-1.5 w-44 border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleBulkCategoryPrice("CHICKEN", bulkChickenPrice)}
                  className="bg-[#C99B55] px-5 py-2.5 text-xs font-semibold text-[#080808]"
                >
                  Apply to All Chicken Products
                </button>
              </div>

              <div className="space-y-3">
                {data.products
                  .filter((p) => p.category === "CHICKEN")
                  .map((p) => (
                    <PriceRowEditor
                      key={p.id}
                      product={p}
                      onSave={(price) =>
                        updateProductField(p.id, { pricePerKg: price }, "Chicken price saved")
                      }
                    />
                  ))}
              </div>
            </div>
          )}

          {/* 04. நாட்டுக்கோழி PRICING */}
          {activeModule === "nattukozhi-pricing" && (
            <div className="space-y-6">
              <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                <h2 className="font-display text-base font-bold">
                  நாட்டுக்கோழி & Mutton Rate Control
                </h2>
                <p className="mt-1 text-xs text-[#888888]">
                  Country Chicken displays “Daily Rate Confirmed at Stall” until
                  you set a numeric ₹/kg rate below. Clear the rate to return to
                  enquiry-only mode.
                </p>
                <div className="mt-4 flex flex-wrap items-end gap-4">
                  <div>
                    <label className="block text-xs text-[#888888]">
                      Bulk Set நாட்டுக்கோழி Rate (₹ / kg)
                    </label>
                    <input
                      type="number"
                      value={bulkNattukozhiPrice}
                      onChange={(e) => setBulkNattukozhiPrice(e.target.value)}
                      placeholder="e.g. 480 (blank = enquiry)"
                      className="mt-1.5 w-52 border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleBulkCategoryPrice("NATTUKOZHI", bulkNattukozhiPrice)
                    }
                    className="bg-[#C99B55] px-5 py-2.5 text-xs font-semibold text-[#080808]"
                  >
                    Publish நாட்டுக்கோழி Rate
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {data.products
                  .filter((p) => p.category === "NATTUKOZHI" || p.category === "MUTTON")
                  .map((p) => (
                    <PriceRowEditor
                      key={p.id}
                      product={p}
                      onSave={(price) =>
                        updateProductField(p.id, { pricePerKg: price }, "Rate updated")
                      }
                    />
                  ))}
              </div>
            </div>
          )}

          {/* 05. INVENTORY MANAGEMENT */}
          {activeModule === "inventory" && (
            <div className="border border-[#F8F6F1]/10 bg-[#151515]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#F8F6F1]/10 text-xs text-[#888888]">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4 text-right">Stock On Hand (kg)</th>
                    <th className="p-4 text-right">Low Alert (kg)</th>
                    <th className="p-4 text-right">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8F6F1]/10">
                  {data.products.map((p) => (
                    <InventoryRowEditor
                      key={p.id}
                      product={p}
                      onSave={(stockKg, lowStockThreshold) =>
                        updateProductField(
                          p.id,
                          { stockKg, lowStockThreshold },
                          "Stock saved"
                        )
                      }
                    />
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {/* 06. RETAIL ORDERS */}
          {activeModule === "retail-orders" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#888888] tabular-nums">
                  {data.orders.length} total order(s)
                </p>
                {data.orders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const csv = buildCsvContent(
                        [
                          "Order Number",
                          "Customer Name",
                          "Mobile",
                          "PIN Code",
                          "Delivery Slot",
                          "Payment Method",
                          "Payment Status",
                          "Order Status",
                          "Total (INR)",
                          "Created At",
                        ],
                        data.orders.map((o) => [
                          o.orderNumber,
                          o.customerName,
                          o.mobile,
                          o.pinCode,
                          o.deliverySlotLabel,
                          o.paymentMethod,
                          o.paymentStatus,
                          o.status,
                          o.totalAmount,
                          o.createdAt,
                        ])
                      );
                      downloadCsvFile(
                        `aj-orders-${new Date().toISOString().slice(0, 10)}.csv`,
                        csv
                      );
                      showToast("Orders CSV exported.");
                    }}
                    className="inline-flex items-center gap-1.5 border border-[#C99B55]/50 bg-[#151515] px-3 py-1.5 text-xs font-semibold text-[#C99B55] hover:bg-[#C99B55] hover:text-[#080808]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Orders CSV</span>
                  </button>
                )}
              </div>
              {data.orders.length === 0 ? (
                <div className="border border-[#F8F6F1]/10 bg-[#151515] p-8 text-sm text-[#888888]">
                  No retail orders placed yet. Orders completed through `/checkout`
                  appear here for kitchen prep and dispatch tracking.
                </div>
              ) : (
                data.orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-[#F8F6F1]/10 bg-[#151515] p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F8F6F1]/10 pb-4">
                      <div>
                        <p className="font-display text-lg font-bold tabular-nums">
                          {order.orderNumber} · {order.customerName}
                        </p>
                        <p className="text-xs text-[#888888]">
                          {order.mobile} · {order.address} ({order.pinCode}) ·{" "}
                          {order.deliverySlotLabel}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-display text-lg font-bold text-[#C99B55] tabular-nums">
                          {formatInr(order.totalAmount)}
                        </span>
                        <select
                          value={order.status}
                          onChange={async (e) => {
                            await fetch(`/api/orders/${order.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            await loadOverview();
                            showToast("Order status updated.");
                          }}
                          className="border border-[#C99B55]/50 bg-[#080808] px-3 py-1.5 text-xs text-[#F8F6F1]"
                        >
                          {ORDER_STATUS_STEPS.map((s) => (
                            <option key={s.key} value={s.key}>
                              {s.label}
                            </option>
                          ))}
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <ul className="space-y-1 text-[#D4CFC4]">
                        {order.items.map((item) => (
                          <li key={item.id}>
                            {item.productName} ({item.prepStyle}) —{" "}
                            {item.weightKg} kg × {item.quantity} (
                            {formatInr(item.lineTotal)})
                          </li>
                        ))}
                      </ul>

                      {order.paymentMethod === "UPI" && (
                        <div className="flex items-center gap-2 bg-[#080808] p-2.5">
                          <span>
                            UPI Ref: {order.paymentReference || "Not entered"} (
                            {order.paymentStatus})
                          </span>
                          {order.paymentStatus !== "VERIFIED" && (
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/orders/${order.id}`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    paymentStatus: "VERIFIED",
                                  }),
                                });
                                await loadOverview();
                                showToast("UPI payment verified.");
                              }}
                              className="bg-[#C99B55] px-2.5 py-1 font-semibold text-[#080808]"
                            >
                              Verify UPI
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 07. WHOLESALE ORDERS & PRICING ENGINE */}
          {activeModule === "wholesale" && (
            <div className="space-y-8">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/wholesale/tiers", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      category: tierCat,
                      minKg: Number(tierMinKg),
                      pricePerKg: tierPrice === "" ? null : Number(tierPrice),
                      discountPercent:
                        tierDiscount === "" ? null : Number(tierDiscount),
                      deliveryCharge: Number(tierDelivery || 0),
                      bulkOfferLabel: tierLabel,
                      validUntil: tierValidUntil || null,
                    }),
                  });
                  if (res.ok) {
                    setTierPrice("");
                    setTierDiscount("");
                    setTierLabel("");
                    await loadOverview();
                    showToast("Wholesale pricing rule saved.");
                  }
                }}
                className="border border-[#F8F6F1]/10 bg-[#151515] p-6"
              >
                <h2 className="font-display text-base font-bold">
                  Configure Dynamic Wholesale Tier
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <select
                    value={tierCat}
                    onChange={(e) => setTierCat(e.target.value)}
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  >
                    <option value="CHICKEN">CHICKEN</option>
                    <option value="NATTUKOZHI">NATTUKOZHI</option>
                    <option value="MUTTON">MUTTON</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={tierMinKg}
                    onChange={(e) => setTierMinKg(e.target.value)}
                    placeholder="Min Quantity (kg)"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    value={tierPrice}
                    onChange={(e) => setTierPrice(e.target.value)}
                    placeholder="Fixed ₹/kg (or blank)"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    value={tierDiscount}
                    onChange={(e) => setTierDiscount(e.target.value)}
                    placeholder="Discount % vs retail"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    value={tierDelivery}
                    onChange={(e) => setTierDelivery(e.target.value)}
                    placeholder="Batch Delivery ₹"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <input
                    type="date"
                    value={tierValidUntil}
                    onChange={(e) => setTierValidUntil(e.target.value)}
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  />
                </div>
                <input
                  value={tierLabel}
                  onChange={(e) => setTierLabel(e.target.value)}
                  placeholder="Offer / Batch Label (e.g. Catering 50 kg Special)"
                  className="mt-3 w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="mt-3 bg-[#C99B55] px-4 py-2 text-xs font-semibold text-[#080808]"
                >
                  Save Wholesale Rule
                </button>
              </form>

              {/* Active Tiers */}
              <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                <h3 className="font-display text-base font-bold">
                  Configured Wholesale Brackets
                </h3>
                <div className="mt-4 divide-y divide-[#F8F6F1]/10 text-sm">
                  {data.wholesaleTiers.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between py-3"
                    >
                      <div>
                        <span className="font-semibold">
                          {t.category} · {t.minKg} kg+
                        </span>{" "}
                        <span className="text-xs text-[#888888]">
                          {t.bulkOfferLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 tabular-nums">
                        <span className="text-[#C99B55]">
                          {t.pricePerKg
                            ? `${formatInr(t.pricePerKg)}/kg`
                            : t.discountPercent
                            ? `${t.discountPercent}% off`
                            : "Enquiry bracket"}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/wholesale/tiers?id=${t.id}`, {
                              method: "DELETE",
                            });
                            await loadOverview();
                            showToast("Tier removed.");
                          }}
                          className="text-[#888888] hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Incoming Enquiries */}
              <div className="space-y-3">
                <h3 className="font-display text-base font-bold">
                  Incoming Wholesale Enquiries
                </h3>
                {data.wholesaleEnquiries.map((eq) => (
                  <div
                    key={eq.id}
                    className="border border-[#F8F6F1]/10 bg-[#151515] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold tabular-nums">
                          {eq.referenceCode} — {eq.businessName} ({eq.customerName})
                        </p>
                        <p className="text-xs text-[#888888]">
                          {eq.category} · {eq.requiredKg} kg · {eq.deliveryLocation} ·
                          Date: {eq.preferredDate} · Ph: {eq.mobile}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <select
                          value={eq.status}
                          onChange={async (e) => {
                            await fetch(`/api/wholesale/enquiries/${eq.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            await loadOverview();
                            showToast("Wholesale enquiry updated.");
                          }}
                          className="border border-[#C99B55]/40 bg-[#080808] px-3 py-1.5 text-xs"
                        >
                          {["NEW", "QUOTED", "CONFIRMED", "COMPLETED", "CANCELLED"].map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                        <a
                          href={buildWhatsAppUrl(
                            `Hello ${eq.customerName}, regarding wholesale enquiry ${eq.referenceCode} (${eq.requiredKg} kg ${eq.category}).`,
                            eq.whatsapp || eq.mobile
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#C99B55] px-3 py-1.5 text-xs font-semibold text-[#080808]"
                        >
                          Reply WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
                {data.wholesaleEnquiries.length === 0 && (
                  <p className="text-sm text-[#888888]">
                    No wholesale enquiries received yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 08. CUSTOMER MANAGEMENT */}
          {activeModule === "customers" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#888888] tabular-nums">
                  {data.customers.length} customer record(s)
                </p>
                {data.customers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const csv = buildCsvContent(
                        [
                          "Customer Name",
                          "Mobile",
                          "Area / PIN",
                          "Retail Orders",
                          "Wholesale Enquiries",
                          "Total Spend (INR)",
                        ],
                        data.customers.map((c) => [
                          c.name,
                          c.mobile,
                          c.pinCode,
                          c.retailOrders,
                          c.wholesaleEnquiries,
                          c.totalSpent,
                        ])
                      );
                      downloadCsvFile(
                        `aj-customers-${new Date().toISOString().slice(0, 10)}.csv`,
                        csv
                      );
                      showToast("Customers CSV exported.");
                    }}
                    className="inline-flex items-center gap-1.5 border border-[#C99B55]/50 bg-[#151515] px-3 py-1.5 text-xs font-semibold text-[#C99B55] hover:bg-[#C99B55] hover:text-[#080808]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Customers CSV</span>
                  </button>
                )}
              </div>
              <div className="border border-[#F8F6F1]/10 bg-[#151515]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#F8F6F1]/10 text-xs text-[#888888]">
                  <tr>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Mobile</th>
                    <th className="p-4">Area / PIN</th>
                    <th className="p-4 text-right">Retail Orders</th>
                    <th className="p-4 text-right">Wholesale Enq.</th>
                    <th className="p-4 text-right">Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8F6F1]/10">
                  {data.customers.map((c) => (
                    <tr key={c.mobile}>
                      <td className="p-4 font-semibold">{c.name}</td>
                      <td className="p-4 tabular-nums">{c.mobile}</td>
                      <td className="p-4 text-xs">{c.pinCode}</td>
                      <td className="p-4 text-right tabular-nums">{c.retailOrders}</td>
                      <td className="p-4 text-right tabular-nums">
                        {c.wholesaleEnquiries}
                      </td>
                      <td className="p-4 text-right font-semibold text-[#C99B55] tabular-nums">
                        {formatInr(c.totalSpent)}
                      </td>
                    </tr>
                  ))}
                  {data.customers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[#888888]">
                        Customer directory populates automatically from real
                        orders and wholesale enquiries.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {/* 09. DELIVERY ZONES & SLOTS */}
          {activeModule === "delivery" && (
            <div className="space-y-8">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/delivery/zones", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      pinCode: zonePin,
                      areaName: zoneArea,
                      deliveryCharge: Number(zoneFee),
                      freeAboveAmount: zoneFree ? Number(zoneFree) : null,
                    }),
                  });
                  if (res.ok) {
                    setZonePin("");
                    setZoneArea("");
                    await loadOverview();
                    showToast("Delivery PIN zone added.");
                  }
                }}
                className="border border-[#F8F6F1]/10 bg-[#151515] p-6"
              >
                <h2 className="font-display text-base font-bold">
                  Add Serviceable PIN Code Zone
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-4">
                  <input
                    required
                    value={zonePin}
                    onChange={(e) => setZonePin(e.target.value)}
                    placeholder="PIN Code"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <input
                    required
                    value={zoneArea}
                    onChange={(e) => setZoneArea(e.target.value)}
                    placeholder="Area / Town Name"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={zoneFee}
                    onChange={(e) => setZoneFee(e.target.value)}
                    placeholder="Delivery Fee ₹"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    value={zoneFree}
                    onChange={(e) => setZoneFree(e.target.value)}
                    placeholder="Free Above ₹"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-3 bg-[#C99B55] px-4 py-2 text-xs font-semibold text-[#080808]"
                >
                  Save Zone
                </button>
              </form>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                  <h3 className="font-display text-base font-bold">
                    PIN Code Zones
                  </h3>
                  <div className="mt-4 divide-y divide-[#F8F6F1]/10 text-sm">
                    {data.zones.map((z) => (
                      <div
                        key={z.id}
                        className="flex items-center justify-between py-3"
                      >
                        <div>
                          <p className="font-semibold tabular-nums">
                            {z.pinCode} — {z.areaName}
                          </p>
                          <p className="text-xs text-[#888888] tabular-nums">
                            Fee {formatInr(z.deliveryCharge)}
                            {z.freeAboveAmount
                              ? ` · Free ≥ ${formatInr(z.freeAboveAmount)}`
                              : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/delivery/zones", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: z.id,
                                isServiceable: !z.isServiceable,
                              }),
                            });
                            await loadOverview();
                          }}
                          className={`px-3 py-1 text-xs ${
                            z.isServiceable
                              ? "bg-emerald-950 text-emerald-300"
                              : "bg-[#080808] text-[#888888]"
                          }`}
                        >
                          {z.isServiceable ? "Active" : "Paused"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                  <h3 className="font-display text-base font-bold">
                    Dispatch Time Slots
                  </h3>
                  <div className="mt-4 divide-y divide-[#F8F6F1]/10 text-sm">
                    {data.slots.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between py-3"
                      >
                        <div>
                          <p className="font-semibold">{s.label}</p>
                          <p className="text-xs text-[#C99B55] tabular-nums">
                            {s.timeRange}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/delivery/slots", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: s.id,
                                isActive: !s.isActive,
                              }),
                            });
                            await loadOverview();
                          }}
                          className={`px-3 py-1 text-xs ${
                            s.isActive
                              ? "bg-emerald-950 text-emerald-300"
                              : "bg-[#080808] text-[#888888]"
                          }`}
                        >
                          {s.isActive ? "Active" : "Disabled"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 10. OFFERS & PROMOTIONS */}
          {activeModule === "offers" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/offers", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      code: offerCode,
                      title: offerTitle,
                      discountType: offerType,
                      discountValue: Number(offerVal),
                      minOrderAmount: Number(offerMin),
                    }),
                  });
                  if (res.ok) {
                    setOfferCode("");
                    setOfferTitle("");
                    await loadOverview();
                    showToast("Promo offer created.");
                  }
                }}
                className="border border-[#F8F6F1]/10 bg-[#151515] p-6"
              >
                <h2 className="font-display text-base font-bold">
                  Create Promo Code
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-5">
                  <input
                    required
                    value={offerCode}
                    onChange={(e) => setOfferCode(e.target.value)}
                    placeholder="CODE (e.g. SUNDAY50)"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm uppercase"
                  />
                  <input
                    required
                    value={offerTitle}
                    onChange={(e) => setOfferTitle(e.target.value)}
                    placeholder="Title"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  />
                  <select
                    value={offerType}
                    onChange={(e) => setOfferType(e.target.value)}
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  >
                    <option value="PERCENT">Percent %</option>
                    <option value="FLAT">Flat ₹</option>
                  </select>
                  <input
                    type="number"
                    value={offerVal}
                    onChange={(e) => setOfferVal(e.target.value)}
                    placeholder="Value"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    value={offerMin}
                    onChange={(e) => setOfferMin(e.target.value)}
                    placeholder="Min Order ₹"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-3 bg-[#C99B55] px-4 py-2 text-xs font-semibold text-[#080808]"
                >
                  Save Offer
                </button>
              </form>

              <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                {data.offers.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between border-b border-[#F8F6F1]/10 py-3 text-sm last:border-b-0"
                  >
                    <div>
                      <span className="font-semibold text-[#C99B55]">
                        {o.code}
                      </span>{" "}
                      — {o.title} (
                      {o.discountType === "PERCENT"
                        ? `${o.discountValue}%`
                        : formatInr(o.discountValue)}{" "}
                      off min {formatInr(o.minOrderAmount)})
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/offers?id=${o.id}`, {
                          method: "DELETE",
                        });
                        await loadOverview();
                      }}
                      className="text-[#888888] hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {data.offers.length === 0 && (
                  <p className="text-sm text-[#888888]">No promo codes active.</p>
                )}
              </div>
            </div>
          )}

          {/* 11. CUSTOMER ENQUIRIES */}
          {activeModule === "enquiries" && (
            <div className="space-y-3">
              {data.enquiries.map((e) => (
                <div
                  key={e.id}
                  className="border border-[#F8F6F1]/10 bg-[#151515] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">
                        {e.name} · {e.phone} ({e.topic})
                      </p>
                      <p className="mt-1 text-sm text-[#D4CFC4]">{e.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={e.status}
                        onChange={async (ev) => {
                          await fetch("/api/enquiries", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              id: e.id,
                              status: ev.target.value,
                            }),
                          });
                          await loadOverview();
                        }}
                        className="border border-[#F8F6F1]/15 bg-[#080808] px-3 py-1.5 text-xs"
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="RESPONDED">RESPONDED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${e.name}, responding to your enquiry (${e.topic}).`,
                          e.phone
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#C99B55] px-3 py-1.5 text-xs font-semibold text-[#080808]"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              ))}
              {data.enquiries.length === 0 && (
                <p className="border border-[#F8F6F1]/10 bg-[#151515] p-6 text-sm text-[#888888]">
                  No general enquiries received yet.
                </p>
              )}
            </div>
          )}

          {/* 12. REVIEWS MODERATION */}
          {activeModule === "reviews" && (
            <div className="space-y-3">
              {data.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-wrap items-center justify-between gap-4 border border-[#F8F6F1]/10 bg-[#151515] p-5"
                >
                  <div>
                    <p className="font-semibold">
                      {rev.customerName}{" "}
                      <span className="text-xs text-[#C99B55] tabular-nums">
                        ({rev.rating}/5)
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-[#D4CFC4]">{rev.comment}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/reviews", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: rev.id, status: "APPROVED" }),
                        });
                        await loadOverview();
                        showToast("Review published on storefront.");
                      }}
                      className="bg-emerald-900 px-3 py-1.5 text-xs text-emerald-100"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/reviews", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: rev.id, status: "REJECTED" }),
                        });
                        await loadOverview();
                      }}
                      className="bg-[#080808] px-3 py-1.5 text-xs text-[#D4CFC4]"
                    >
                      Hide
                    </button>
                  </div>
                </div>
              ))}
              {data.reviews.length === 0 && (
                <p className="border border-[#F8F6F1]/10 bg-[#151515] p-6 text-sm text-[#888888]">
                  No customer feedback submissions yet.
                </p>
              )}
            </div>
          )}

          {/* 13. WEBSITE CONTENT */}
          {activeModule === "content" && (
            <div className="space-y-8">
              <div className="space-y-4 border border-[#F8F6F1]/10 bg-[#151515] p-6">
                <h2 className="font-display text-base font-bold">
                  Storefront Copy & Hours
                </h2>
                <input
                  value={settingsDraft.heroHeadline}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })
                  }
                  placeholder="Hero Headline"
                  className="w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                />
                <input
                  value={settingsDraft.heroSubheadline}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      heroSubheadline: e.target.value,
                    })
                  }
                  placeholder="Hero Subheadline"
                  className="w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  value={settingsDraft.aboutStory}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, aboutStory: e.target.value })
                  }
                  className="w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={settingsDraft.hoursWeekday}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        hoursWeekday: e.target.value,
                      })
                    }
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  />
                  <input
                    value={settingsDraft.hoursSunday}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        hoursSunday: e.target.value,
                      })
                    }
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    saveSettings({
                      heroHeadline: settingsDraft.heroHeadline,
                      heroSubheadline: settingsDraft.heroSubheadline,
                      aboutStory: settingsDraft.aboutStory,
                      hoursWeekday: settingsDraft.hoursWeekday,
                      hoursSunday: settingsDraft.hoursSunday,
                    })
                  }
                  className="bg-[#C99B55] px-5 py-2.5 text-xs font-semibold text-[#080808]"
                >
                  Save Content Changes
                </button>
              </div>

              <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                <h2 className="font-display text-base font-bold">Manage FAQs</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input
                    value={faqQ}
                    onChange={(e) => setFaqQ(e.target.value)}
                    placeholder="Question (English)"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                  />
                  <input
                    value={faqTamilQ}
                    onChange={(e) => setFaqTamilQ(e.target.value)}
                    placeholder="Question (Tamil optional)"
                    className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 font-tamil text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={faqA}
                  onChange={(e) => setFaqA(e.target.value)}
                  placeholder="Answer"
                  className="mt-3 w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!faqQ || !faqA) return;
                    await fetch("/api/faqs", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        question: faqQ,
                        tamilQuestion: faqTamilQ,
                        answer: faqA,
                      }),
                    });
                    setFaqQ("");
                    setFaqTamilQ("");
                    setFaqA("");
                    await loadOverview();
                    showToast("FAQ added.");
                  }}
                  className="mt-3 bg-[#F8F6F1] px-4 py-2 text-xs font-semibold text-[#080808]"
                >
                  Add FAQ Item
                </button>
              </div>
            </div>
          )}

          {/* 14. ANALYTICS (Strictly Real DB Events & Aggregates) */}
          {activeModule === "analytics" && (
            <div className="space-y-8">
              <div className="grid gap-px border border-[#F8F6F1]/10 bg-[#F8F6F1]/10 sm:grid-cols-3">
                <div className="bg-[#151515] p-6">
                  <p className="text-xs text-[#888888]">Retail Revenue</p>
                  <p className="font-display mt-2 text-2xl font-bold tabular-nums">
                    {formatInr(data.analytics.retailRevenue)}
                  </p>
                </div>
                <div className="bg-[#151515] p-6">
                  <p className="text-xs text-[#888888]">Confirmed Wholesale</p>
                  <p className="font-display mt-2 text-2xl font-bold text-[#C99B55] tabular-nums">
                    {formatInr(data.analytics.confirmedWholesaleRevenue)}
                  </p>
                </div>
                <div className="bg-[#151515] p-6">
                  <p className="text-xs text-[#888888]">Repeat Customers</p>
                  <p className="font-display mt-2 text-2xl font-bold tabular-nums">
                    {data.analytics.repeatCustomersCount} /{" "}
                    {data.analytics.uniqueCustomersCount}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                  <h2 className="font-display text-base font-bold">
                    Real Funnel & Abandoned Carts
                  </h2>
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Add to Cart Events</span>
                      <span className="tabular-nums">
                        {data.analytics.addToCartCount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Checkouts Initiated</span>
                      <span className="tabular-nums">
                        {data.analytics.checkoutStartedCount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Orders Completed</span>
                      <span className="tabular-nums">
                        {data.analytics.activeOrders}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#F8F6F1]/10 pt-2">
                      <span>Uncompleted Checkouts</span>
                      <span className="text-amber-300 tabular-nums">
                        {data.analytics.abandonedCartsEstimate}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Checkout Conversion Rate</span>
                      <span className="text-[#C99B55] tabular-nums">
                        {data.analytics.conversionRatePercent !== null
                          ? `${data.analytics.conversionRatePercent}%`
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                  <h2 className="font-display text-base font-bold">
                    Product Sales Breakdown
                  </h2>
                  {data.analytics.productPerformance.length === 0 ? (
                    <p className="mt-4 text-sm text-[#888888]">
                      Product volume and revenue appear here once retail orders
                      are recorded.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3 text-sm">
                      {data.analytics.productPerformance.map((p) => (
                        <div key={p.name} className="flex justify-between">
                          <span>
                            {p.name} ({p.kgSold.toFixed(1)} kg)
                          </span>
                          <span className="text-[#C99B55] tabular-nums">
                            {formatInr(p.revenue)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 15. SETTINGS & VERIFICATION */}
          {activeModule === "settings" && (
            <div className="space-y-8">
              <div className="space-y-4 border border-[#F8F6F1]/10 bg-[#151515] p-6">
                <h2 className="font-display text-base font-bold">
                  Halal Compliance Verification Control
                </h2>
                <label className="flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={settingsDraft.halalVerified}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        halalVerified: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#C99B55]"
                  />
                  <span>
                    Confirm Halal Compliance Verified (enables “100% HALAL”
                    display in intro and storefront)
                  </span>
                </label>

                <div className="grid gap-4 pt-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#888888]">
                      Business Phone
                    </label>
                    <input
                      value={settingsDraft.phone}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                      }
                      className="mt-1 w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#888888]">
                      WhatsApp Business Number
                    </label>
                    <input
                      value={settingsDraft.whatsapp}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          whatsapp: e.target.value,
                        })
                      }
                      className="mt-1 w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#888888]">
                      Merchant UPI ID
                    </label>
                    <input
                      value={settingsDraft.upiId}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, upiId: e.target.value })
                      }
                      placeholder="merchant@okaxis"
                      className="mt-1 w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#888888]">
                      Google Analytics 4 Measurement ID
                    </label>
                    <input
                      value={settingsDraft.ga4MeasurementId}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          ga4MeasurementId: e.target.value,
                        })
                      }
                      placeholder="G-XXXXXXXXXX"
                      className="mt-1 w-full border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-2 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settingsDraft.codEnabled}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          codEnabled: e.target.checked,
                        })
                      }
                      className="accent-[#C99B55]"
                    />
                    <span>Cash on Delivery</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settingsDraft.upiEnabled}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          upiEnabled: e.target.checked,
                        })
                      }
                      className="accent-[#C99B55]"
                    />
                    <span>UPI Direct</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settingsDraft.gatewayEnabled}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          gatewayEnabled: e.target.checked,
                        })
                      }
                      className="accent-[#C99B55]"
                    />
                    <span>Razorpay Gateway (requires server env keys)</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => saveSettings(settingsDraft)}
                  className="bg-[#C99B55] px-5 py-2.5 text-xs font-semibold text-[#080808]"
                >
                  Save All Settings
                </button>
              </div>

              {/* Staff Roles */}
              {data.session.role === "SUPER_ADMIN" && (
                <div className="border border-[#F8F6F1]/10 bg-[#151515] p-6">
                  <h2 className="font-display text-base font-bold">
                    Role-Based Admin Users
                  </h2>
                  <div className="mt-4 divide-y divide-[#F8F6F1]/10 text-sm">
                    {data.adminUsers.map((u) => (
                      <div key={u.id} className="flex justify-between py-2.5">
                        <span>
                          {u.name} ({u.email})
                        </span>
                        <span className="text-xs text-[#C99B55]">{u.role}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-4">
                    <input
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      placeholder="Staff Name"
                      className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-xs"
                    />
                    <input
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      placeholder="Email"
                      className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-xs"
                    />
                    <input
                      type="password"
                      value={staffPass}
                      onChange={(e) => setStaffPass(e.target.value)}
                      placeholder="Password (8+ chars)"
                      className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-xs"
                    />
                    <select
                      value={staffRole}
                      onChange={(e) => setStaffRole(e.target.value)}
                      className="border border-[#F8F6F1]/10 bg-[#080808] px-3 py-2 text-xs"
                    >
                      <option value="MANAGER">MANAGER</option>
                      <option value="DISPATCH">DISPATCH</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch("/api/admin/auth", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          name: staffName,
                          email: staffEmail,
                          password: staffPass,
                          role: staffRole,
                        }),
                      });
                      if (res.ok) {
                        setStaffName("");
                        setStaffEmail("");
                        setStaffPass("");
                        await loadOverview();
                        showToast("Staff account added.");
                      } else {
                        const err = await res.json();
                        showToast(err.error || "Could not create user.");
                      }
                    }}
                    className="mt-3 bg-[#F8F6F1] px-4 py-2 text-xs font-semibold text-[#080808]"
                  >
                    Create Staff User
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function PriceRowEditor({
  product,
  onSave,
}: {
  product: AdminPayload["products"][number];
  onSave: (pricePerKg: number | null) => Promise<void>;
}) {
  const [val, setVal] = useState(
    typeof product.pricePerKg === "number" ? String(product.pricePerKg) : ""
  );

  useEffect(() => {
    setVal(typeof product.pricePerKg === "number" ? String(product.pricePerKg) : "");
  }, [product.pricePerKg]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border border-[#F8F6F1]/10 bg-[#151515] p-4">
      <div>
        <p className="font-semibold text-sm">{product.name}</p>
        <p className="font-tamil text-xs text-[#888888]">{product.tamilName}</p>
      </div>
      <div className="flex items-center gap-3">
        <input
          type="number"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Enquiry only"
          className="w-36 border border-[#F8F6F1]/10 bg-[#080808] px-3 py-1.5 text-sm tabular-nums"
        />
        <button
          type="button"
          onClick={() => onSave(val === "" ? null : Number(val))}
          className="bg-[#C99B55] px-4 py-1.5 text-xs font-semibold text-[#080808]"
        >
          Save Rate
        </button>
      </div>
    </div>
  );
}

function InventoryRowEditor({
  product,
  onSave,
}: {
  product: AdminPayload["products"][number];
  onSave: (stockKg: number, lowStockThreshold: number) => Promise<void>;
}) {
  const [stock, setStock] = useState(String(product.stockKg));
  const [thresh, setThresh] = useState(String(product.lowStockThreshold));

  return (
    <tr>
      <td className="p-4">
        <p className="font-semibold">{product.name}</p>
        <p className="text-xs text-[#888888]">{product.category}</p>
      </td>
      <td className="p-4 text-right">
        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="w-24 border border-[#F8F6F1]/10 bg-[#080808] px-2 py-1 text-right text-sm tabular-nums"
        />
      </td>
      <td className="p-4 text-right">
        <input
          type="number"
          value={thresh}
          onChange={(e) => setThresh(e.target.value)}
          className="w-20 border border-[#F8F6F1]/10 bg-[#080808] px-2 py-1 text-right text-sm tabular-nums"
        />
      </td>
      <td className="p-4 text-right">
        <button
          type="button"
          onClick={() => onSave(Number(stock), Number(thresh))}
          className="bg-[#C99B55] px-3 py-1.5 text-xs font-semibold text-[#080808]"
        >
          Save
        </button>
      </td>
    </tr>
  );
}
