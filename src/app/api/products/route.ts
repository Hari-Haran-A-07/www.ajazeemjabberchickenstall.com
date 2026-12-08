import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { FALLBACK_PRODUCTS } from "@/lib/store-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const featured = searchParams.get("featured");
  const includeUnavailable = searchParams.get("includeUnavailable") === "true";

  const where: Record<string, unknown> = {};
  if (category) where.category = category.toUpperCase();
  if (featured === "true") where.isFeatured = true;
  if (!includeUnavailable) where.isAvailable = true;

  try {
    const products = await prisma.product.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ products });
  } catch {
    const filtered = FALLBACK_PRODUCTS.filter((p) => {
      if (category && p.category !== category.toUpperCase()) return false;
      if (featured === "true" && !p.isFeatured) return false;
      return true;
    });
    return NextResponse.json({ products: filtered });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    }
    const baseSlug = (body.slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const pricePerKg =
      body.pricePerKg === "" || body.pricePerKg === null || body.pricePerKg === undefined
        ? null
        : Number(body.pricePerKg);

    const product = await prisma.product.create({
      data: {
        slug,
        name,
        tamilName: String(body.tamilName || ""),
        category: String(body.category || "CHICKEN").toUpperCase(),
        description: String(body.description || ""),
        tamilDescription: String(body.tamilDescription || ""),
        pricePerKg: pricePerKg !== null && !Number.isNaN(pricePerKg) ? pricePerKg : null,
        stockKg: Number(body.stockKg ?? 50),
        lowStockThreshold: Number(body.lowStockThreshold ?? 10),
        isAvailable: Boolean(body.isAvailable ?? true),
        isFeatured: Boolean(body.isFeatured ?? false),
        imageUrl: String(body.imageUrl || "/images/chicken-prep-hero.jpg"),
        prepStylesJson:
          typeof body.prepStylesJson === "string"
            ? body.prepStylesJson
            : JSON.stringify(
                body.prepStyles || [
                  { id: "curry-cut", label: "Curry Cut", extraPerKg: 0 },
                  { id: "whole", label: "Whole Dressed", extraPerKg: 0 },
                ]
              ),
        weightOptionsJson:
          typeof body.weightOptionsJson === "string"
            ? body.weightOptionsJson
            : JSON.stringify(body.weightOptions || [0.5, 1, 1.5, 2]),
        sortOrder: Number(body.sortOrder ?? 10),
      },
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product" },
      { status: 400 }
    );
  }
}
