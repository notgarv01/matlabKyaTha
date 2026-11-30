import { NextResponse } from "next/server";
import { getProviderCapabilities } from "@/lib/ai-provider";

export async function GET() {
  return NextResponse.json({
    ok: true,
    providers: getProviderCapabilities(),
  });
}
