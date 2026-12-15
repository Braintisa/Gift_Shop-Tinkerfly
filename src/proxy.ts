import { NextResponse, type NextRequest } from "next/server";
import { adminCookie, getAdminSession } from "@/lib/admin-auth";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const readOnly = request.method === "GET" || request.method === "HEAD";
  if (path === "/api/site-settings" && readOnly) return NextResponse.next();

  const origin = request.headers.get("origin");
  if (!readOnly && origin) {
    const host = URL.canParse(origin) ? new URL(origin).host : null;
    if (host !== request.headers.get("host")) {
      return NextResponse.json({ error: "Cross-origin admin request rejected" }, { status: 403 });
    }
  }
  if (path === "/api/admin/login" || path === "/api/admin/session") return NextResponse.next();

  try {
    if (await getAdminSession(request.cookies.get(adminCookie)?.value)) return NextResponse.next();
    return NextResponse.json({ error: "Admin sign-in required" }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "Admin backend is unavailable" }, { status: 503 });
  }
}

export const config = { matcher: ["/api/admin/:path*", "/api/site-settings"] };
