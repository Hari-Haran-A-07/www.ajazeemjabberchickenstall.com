import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pinCode = String(searchParams.get("pin") || "").trim();
  const subtotal = Number(searchParams.get("subtotal") || 0);

  const slots = await prisma.deliverySlot.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  if (!pinCode) {
    const zones = await prisma.deliveryZone.findMany({
      where: { isServiceable: true },
      orderBy: { pinCode: "asc" },
    });
    return NextResponse.json({ zones, slots, zone: null });
  }

  const zone = await prisma.deliveryZone.findUnique({
    where: { pinCode },
  });

  if (!zone || !zone.isServiceable) {
    return NextResponse.json({
      serviceable: false,
      pinCode,
      zone: null,
      deliveryCharge: null,
      slots,
      message: `PIN code ${pinCode} is currently outside active home delivery zones. Confirm availability via WhatsApp (+91 96008 91616) or select stall pickup.`,
    });
  }

  const qualifiesFree =
    typeof zone.freeAboveAmount === "number" && subtotal >= zone.freeAboveAmount;
  const deliveryCharge = qualifiesFree ? 0 : zone.deliveryCharge;

  return NextResponse.json({
    serviceable: true,
    pinCode,
    zone,
    deliveryCharge,
    qualifiesFree,
    slots,
    message: `Delivery available to ${zone.areaName} (${zone.pinCode}).`,
  });
}
