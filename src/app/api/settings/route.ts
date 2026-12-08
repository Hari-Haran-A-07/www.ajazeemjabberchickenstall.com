import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/store-data";

export async function GET() {
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });
    return NextResponse.json({ settings: settings ?? DEFAULT_SETTINGS });
  } catch {
    return NextResponse.json({ settings: DEFAULT_SETTINGS });
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const allowedFields = [
      "businessName",
      "shortName",
      "tagline",
      "address",
      "phone",
      "whatsapp",
      "hoursWeekday",
      "hoursSunday",
      "halalVerified",
      "halalBadgeText",
      "halalVerificationNote",
      "heroHeadline",
      "heroSubheadline",
      "aboutStory",
      "upiId",
      "upiMerchantName",
      "codEnabled",
      "upiEnabled",
      "gatewayEnabled",
      "ga4MeasurementId",
    ] as const;

    const data: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (key in body) data[key] = body[key];
    }

    const updated = await prisma.siteSettings.update({
      where: { id: "default" },
      data,
    });
    return NextResponse.json({ settings: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update settings" },
      { status: 400 }
    );
  }
}
