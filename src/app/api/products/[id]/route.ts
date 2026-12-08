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

    if ("name" in body) data.name = String(body.name);
    if ("tamilName" in body) data.tamilName = String(body.tamilName);
    if ("category" in body) data.category = String(body.category).toUpperCase();
    if ("description" in body) data.description = String(body.description);
    if ("tamilDescription" in body) data.tamilDescription = String(body.tamilDescription);
    if ("pricePerKg" in body) {
      data.pricePerKg =
        body.pricePerKg === null || body.pricePerKg === ""
          ? null
          : Number(body.pricePerKg);
    }
    if ("stockKg" in body) data.stockKg = Number(body.stockKg);
    if ("lowStockThreshold" in body) data.lowStockThreshold = Number(body.lowStockThreshold);
    if ("isAvailable" in body) data.isAvailable = Boolean(body.isAvailable);
    if ("isFeatured" in body) data.isFeatured = Boolean(body.isFeatured);
    if ("imageUrl" in body) data.imageUrl = String(body.imageUrl);
    if ("prepStylesJson" in body) data.prepStylesJson = String(body.prepStylesJson);
    if ("weightOptionsJson" in body) data.weightOptionsJson = String(body.weightOptionsJson);
    if ("sortOrder" in body) data.sortOrder = Number(body.sortOrder);

    const product = await prisma.product.update({ where: { id }, data });
    return NextResponse.json({ product });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete product" },
      { status: 400 }
    );
  }
}
