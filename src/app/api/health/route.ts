import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbStatus: "connected" | "fallback" = "fallback";
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = "connected";
  } catch {
    dbStatus = "fallback";
  }

  return NextResponse.json({
    status: "ok",
    service: "aj-azeem-jabbar-meat-commerce",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}
