import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = String(searchParams.get("orderNumber") || "")
    .trim()
    .toUpperCase();
  const mobile = String(searchParams.get("mobile") || "").replace(/\D/g, "");

  if (!orderNumber || mobile.length < 4) {
    return NextResponse.json(
      { error: "Enter both Order Number and registered Mobile Number." },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      statusLogs: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: `No order found with reference ${orderNumber}.` },
      { status: 404 }
    );
  }

  const orderMobileDigits = order.mobile.replace(/\D/g, "");
  if (
    orderMobileDigits !== mobile &&
    !orderMobileDigits.endsWith(mobile.slice(-10))
  ) {
    return NextResponse.json(
      { error: "Mobile number does not match this order reference." },
      { status: 403 }
    );
  }

  return NextResponse.json({ order });
}
