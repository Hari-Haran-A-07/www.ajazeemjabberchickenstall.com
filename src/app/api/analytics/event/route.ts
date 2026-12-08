import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ALLOWED_EVENTS = [
  "PAGE_VIEW",
  "ADD_TO_CART",
  "CHECKOUT_STARTED",
  "ORDER_COMPLETED",
  "WHOLESALE_ENQUIRY",
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const eventType = String(body.eventType || "").toUpperCase();
    if (!ALLOWED_EVENTS.includes(eventType)) {
      return NextResponse.json({ error: "Invalid event type" }, { status: 400 });
    }
    await prisma.analyticsEvent.create({
      data: {
        eventType,
        sessionId: String(body.sessionId || "").slice(0, 64),
        productSlug: String(body.productSlug || "").slice(0, 100),
        category: String(body.category || "").slice(0, 32),
        value: typeof body.value === "number" ? body.value : null,
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to record event" }, { status: 400 });
  }
}
