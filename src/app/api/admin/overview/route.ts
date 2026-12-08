import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [
    products,
    orders,
    wholesaleEnquiries,
    wholesaleTiers,
    zones,
    slots,
    offers,
    enquiries,
    reviews,
    faqs,
    events,
    settings,
    adminUsers,
  ] = await Promise.all([
    prisma.product.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.order.findMany({
      include: { items: true, statusLogs: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.wholesaleEnquiry.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.wholesaleTier.findMany({ orderBy: [{ category: "asc" }, { minKg: "asc" }] }),
    prisma.deliveryZone.findMany({ orderBy: { pinCode: "asc" } }),
    prisma.deliverySlot.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.offer.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.customerEnquiry.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.customerReview.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.analyticsEvent.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.adminUser.findMany({
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const activeOrders = orders.filter((o) => o.status !== "CANCELLED");
  const retailRevenue = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const confirmedWholesaleRevenue = wholesaleEnquiries
    .filter((w) => w.status === "CONFIRMED" || w.status === "COMPLETED")
    .reduce((sum, w) => sum + (w.estimatedTotal || 0), 0);

  // Derive real customer directory from Retail Orders + Wholesale Enquiries
  const customerMap = new Map<
    string,
    {
      mobile: string;
      name: string;
      pinCode: string;
      retailOrders: number;
      wholesaleEnquiries: number;
      totalSpent: number;
      lastSeenAt: string;
    }
  >();

  for (const o of orders) {
    const key = o.mobile.replace(/\D/g, "").slice(-10) || o.mobile;
    const prev = customerMap.get(key) || {
      mobile: o.mobile,
      name: o.customerName,
      pinCode: o.pinCode,
      retailOrders: 0,
      wholesaleEnquiries: 0,
      totalSpent: 0,
      lastSeenAt: o.createdAt.toISOString(),
    };
    prev.retailOrders += 1;
    if (o.status !== "CANCELLED") prev.totalSpent += o.totalAmount;
    if (o.createdAt.toISOString() > prev.lastSeenAt) {
      prev.lastSeenAt = o.createdAt.toISOString();
    }
    customerMap.set(key, prev);
  }

  for (const w of wholesaleEnquiries) {
    const key = w.mobile.replace(/\D/g, "").slice(-10) || w.mobile;
    const prev = customerMap.get(key) || {
      mobile: w.mobile,
      name: `${w.customerName} (${w.businessName})`,
      pinCode: w.deliveryLocation,
      retailOrders: 0,
      wholesaleEnquiries: 0,
      totalSpent: 0,
      lastSeenAt: w.createdAt.toISOString(),
    };
    prev.wholesaleEnquiries += 1;
    if (w.createdAt.toISOString() > prev.lastSeenAt) {
      prev.lastSeenAt = w.createdAt.toISOString();
    }
    customerMap.set(key, prev);
  }

  const customers = Array.from(customerMap.values()).sort(
    (a, b) => b.totalSpent - a.totalSpent
  );

  // Product performance calculated solely from real OrderItems
  const perfMap = new Map<string, { name: string; category: string; kgSold: number; revenue: number }>();
  for (const o of activeOrders) {
    for (const item of o.items) {
      const existing = perfMap.get(item.productId) || {
        name: item.productName,
        category: item.category,
        kgSold: 0,
        revenue: 0,
      };
      existing.kgSold += item.weightKg * item.quantity;
      existing.revenue += item.lineTotal;
      perfMap.set(item.productId, existing);
    }
  }

  const addToCartCount = events.filter((e) => e.eventType === "ADD_TO_CART").length;
  const checkoutStartedCount = events.filter((e) => e.eventType === "CHECKOUT_STARTED").length;
  const orderCompletedCount = activeOrders.length;
  const abandonedCartsEstimate = Math.max(0, checkoutStartedCount - orderCompletedCount);
  const repeatCustomersCount = customers.filter(
    (c) => c.retailOrders + c.wholesaleEnquiries > 1
  ).length;
  const deliveredOrdersCount = orders.filter((o) => o.status === "DELIVERED").length;

  return NextResponse.json({
    session,
    settings,
    products,
    orders,
    wholesaleEnquiries,
    wholesaleTiers,
    zones,
    slots,
    offers,
    enquiries,
    reviews,
    faqs,
    customers,
    adminUsers,
    analytics: {
      totalOrders: orders.length,
      activeOrders: activeOrders.length,
      deliveredOrders: deliveredOrdersCount,
      retailRevenue,
      confirmedWholesaleRevenue,
      totalRevenue: retailRevenue + confirmedWholesaleRevenue,
      wholesaleEnquiryCount: wholesaleEnquiries.length,
      uniqueCustomersCount: customers.length,
      repeatCustomersCount,
      addToCartCount,
      checkoutStartedCount,
      abandonedCartsEstimate,
      conversionRatePercent:
        checkoutStartedCount > 0
          ? Number(((orderCompletedCount / checkoutStartedCount) * 100).toFixed(1))
          : null,
      productPerformance: Array.from(perfMap.values()).sort(
        (a, b) => b.revenue - a.revenue
      ),
      lowStockProducts: products.filter((p) => p.stockKg <= p.lowStockThreshold),
    },
  });
}
