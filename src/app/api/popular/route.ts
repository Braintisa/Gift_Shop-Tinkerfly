import { NextResponse } from "next/server";
import { getStoreCatalog } from "@/lib/store-catalog";

export async function GET() {
  try {
    return NextResponse.json((await getStoreCatalog()).featured);
  } catch {
    return NextResponse.json({ error: "Featured bouquets are temporarily unavailable" }, { status: 503 });
  }
}
