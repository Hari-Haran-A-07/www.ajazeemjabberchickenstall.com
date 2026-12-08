import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAdminSession,
  getClearSessionCookieConfig,
  getSessionCookieConfig,
  hashPassword,
  signSessionToken,
  verifyPassword,
  type AdminRole,
} from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({ session });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as AdminRole,
    });

    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Authentication failed" },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(getClearSessionCookieConfig());
  return response;
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only SUPER_ADMIN can create or modify staff roles." },
      { status: 403 }
    );
  }
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "MANAGER").toUpperCase();

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        { error: "Name, valid email, and password (8+ chars) are required." },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(password),
        role: ["SUPER_ADMIN", "MANAGER", "DISPATCH"].includes(role) ? role : "MANAGER",
        isActive: true,
      },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not add admin user" },
      { status: 400 }
    );
  }
}
