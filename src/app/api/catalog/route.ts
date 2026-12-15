import { NextResponse } from "next/server";
import { getStoreCatalog } from "@/lib/store-catalog";

export async function GET() {
  try {
    return NextResponse.json((await getStoreCatalog()).categories);
  } catch {
    return NextResponse.json({ error: "Collections are temporarily unavailable" }, { status: 503 });
  }
}
