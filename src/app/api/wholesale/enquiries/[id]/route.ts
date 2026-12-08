import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await request.json();
    const data: Record<string, unknown> = {};
    if ("status" in body) data.status = String(body.status);
    if ("quotedPricePerKg" in body) {
      data.quotedPricePerKg =
        body.quotedPricePerKg === null || body.quotedPricePerKg === ""
          ? null
          : Number(body.quotedPricePerKg);
    }
    if ("estimatedTotal" in body) {
      data.estimatedTotal =
        body.estimatedTotal === null || body.estimatedTotal === ""
          ? null
          : Number(body.estimatedTotal);
    }
    if ("adminNotes" in body) data.adminNotes = String(body.adminNotes);

    const enquiry = await prisma.wholesaleEnquiry.update({
      where: { id },
      data,
    });
    return NextResponse.json({ enquiry });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 400 }
    );
  }
}
