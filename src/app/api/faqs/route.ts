import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";
  const faqs = await prisma.faqItem.findMany({
    where: all ? {} : { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  return NextResponse.json({ faqs });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const faq = await prisma.faqItem.create({
    data: {
      question: String(body.question || "").trim(),
      tamilQuestion: String(body.tamilQuestion || "").trim(),
      answer: String(body.answer || "").trim(),
      sortOrder: Number(body.sortOrder ?? 10),
      isActive: Boolean(body.isActive ?? true),
    },
  });
  return NextResponse.json({ faq }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const id = String(body.id || "");
  const data: Record<string, unknown> = {};
  if ("question" in body) data.question = String(body.question);
  if ("tamilQuestion" in body) data.tamilQuestion = String(body.tamilQuestion);
  if ("answer" in body) data.answer = String(body.answer);
  if ("isActive" in body) data.isActive = Boolean(body.isActive);
  if ("sortOrder" in body) data.sortOrder = Number(body.sortOrder);
  const faq = await prisma.faqItem.update({ where: { id }, data });
  return NextResponse.json({ faq });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.faqItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
