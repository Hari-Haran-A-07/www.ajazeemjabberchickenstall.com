import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FALLBACK_SLOTS, FALLBACK_ZONES } from "@/lib/store-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pinCode = String(searchParams.get("pin") || "").trim();
  const subtotal = Number(searchParams.get("subtotal") || 0);

  let slots = FALLBACK_SLOTS;
  let zones = FALLBACK_ZONES;
  let zone = null;

  try {
    slots = await prisma.deliverySlot.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (!pinCode) {
      zones = await prisma.deliveryZone.findMany({
        where: { isServiceable: true },
        orderBy: { pinCode: "asc" },
      });
      return NextResponse.json({ zones, slots, zone: null });
    }
    zone = await prisma.deliveryZone.findUnique({ where: { pinCode } });
  } catch {
    if (!pinCode) return NextResponse.json({ zones, slots, zone: null });
    zone = FALLBACK_ZONES.find((z) => z.pinCode === pinCode) ?? null;
  }

  if (!pinCode) {
    return NextResponse.json({ zones, slots, zone: null });
  }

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
