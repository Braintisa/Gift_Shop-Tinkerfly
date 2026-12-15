import { NextResponse } from "next/server";
import { getPublicSettings } from "@/lib/site-settings";

export async function GET() {
  try {
    return NextResponse.json(await getPublicSettings(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Site settings are temporarily unavailable" }, { status: 503 });
  }
}
