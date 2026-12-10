import { NextResponse } from "next/server";
import { fermerSession } from "@/lib/compte";

export const dynamic = "force-dynamic";

export async function POST() {
  await fermerSession();
  return NextResponse.json({ ok: true });
}
