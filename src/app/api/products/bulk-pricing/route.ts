import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const category = String(body.category || "").toUpperCase();
    if (!["CHICKEN", "NATTUKOZHI", "MUTTON"].includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }
    const pricePerKg =
      body.pricePerKg === null || body.pricePerKg === ""
        ? null
        : Number(body.pricePerKg);

    if (pricePerKg !== null && (Number.isNaN(pricePerKg) || pricePerKg <= 0)) {
      return NextResponse.json({ error: "Price must be greater than 0" }, { status: 400 });
    }

    const result = await prisma.product.updateMany({
      where: { category },
      data: { pricePerKg },
    });

    const products = await prisma.product.findMany({
      where: { category },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({ updatedCount: result.count, products });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bulk price update failed" },
      { status: 400 }
    );
  }
}
