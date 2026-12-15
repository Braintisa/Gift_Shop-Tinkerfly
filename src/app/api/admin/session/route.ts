import { NextResponse, type NextRequest } from "next/server";
import { adminCookie, getAdminSession } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  try {
    const user = await getAdminSession(request.cookies.get(adminCookie)?.value);
    return NextResponse.json({ user }, { status: user ? 200 : 401, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Admin backend is unavailable" }, { status: 503 });
  }
}

export function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookie, "", { path: "/", httpOnly: true, sameSite: "strict", maxAge: 0 });
  return response;
}
