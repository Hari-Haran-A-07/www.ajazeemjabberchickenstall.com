import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";

  if (all) {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const reviews = await prisma.customerReview.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ reviews });
  }

  const reviews = await prisma.customerReview.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reviews });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const location = String(body.location || "").trim();
    const orderNumber = String(body.orderNumber || "").trim().toUpperCase();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
    const comment = String(body.comment || "").trim();
    const category = String(body.category || "CHICKEN").toUpperCase();

    if (!customerName || !comment) {
      return NextResponse.json(
        { error: "Customer name and feedback message are required." },
        { status: 400 }
      );
    }

    const review = await prisma.customerReview.create({
      data: {
        customerName,
        location,
        orderNumber,
        rating,
        comment,
        category,
        status: "PENDING",
      },
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit review" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const id = String(body.id || "");
  const status = String(body.status || "APPROVED");
  const review = await prisma.customerReview.update({
    where: { id },
    data: { status },
  });
  return NextResponse.json({ review });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.customerReview.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
