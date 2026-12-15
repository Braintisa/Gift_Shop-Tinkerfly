import { NextResponse, type NextRequest } from "next/server";
import { adminCookie, adminSessionSeconds, checkAdminPassword, createAdminSession, findAdminByEmail } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password || email.length > 254 || password.length > 256) {
    return NextResponse.json({ error: "Enter a valid email and password" }, { status: 400 });
  }

  try {
    const admin = await findAdminByEmail(email);
    if (!admin || !await checkAdminPassword(password, admin.password_hash)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(adminCookie, createAdminSession(admin), {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: adminSessionSeconds,
    });
    return response;
  } catch (error) {
    console.error("Admin sign-in could not access the configured backend", error instanceof Error ? error.name : "Unknown error");
    return NextResponse.json({ error: "Admin backend is unavailable" }, { status: 503 });
  }
}
