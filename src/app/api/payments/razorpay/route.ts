import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

/**
 * Server-side Razorpay payment gateway verification scaffold.
 * Never fabricates payment success: requires valid RAZORPAY_KEY_ID &
 * RAZORPAY_KEY_SECRET in server environment and gatewayEnabled=true in Admin Settings.
 */
export async function POST(request: Request) {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!settings?.gatewayEnabled || !keyId || !keySecret) {
    return NextResponse.json(
      {
        error:
          "Online payment gateway is not configured on the server yet. Please use Cash on Delivery or UPI.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const amountPaise = Math.round(Number(body.amountInr || 0) * 100);
    if (amountPaise <= 0) {
      return NextResponse.json({ error: "Invalid order amount" }, { status: 400 });
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `aj_${Date.now()}`,
      }),
    });
    const rzpData = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: rzpData?.error?.description || "Gateway order creation failed" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      razorpayOrderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency,
      keyId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment gateway error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return NextResponse.json(
      { error: "Gateway secret unavailable for verification" },
      { status: 503 }
    );
  }

  const body = await request.json();
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing signature payload" }, { status: 400 });
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expected !== razorpay_signature) {
    return NextResponse.json(
      { verified: false, error: "Payment signature verification failed" },
      { status: 400 }
    );
  }

  if (orderId) {
    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "VERIFIED",
        paymentReference: razorpay_payment_id,
        razorpayOrderId: razorpay_order_id,
      },
    });
  }

  return NextResponse.json({ verified: true, paymentId: razorpay_payment_id });
}
