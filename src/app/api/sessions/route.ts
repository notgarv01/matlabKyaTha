import { NextResponse } from "next/server";
import { createSession } from "@/lib/session-store";

export async function POST() {
  const session = createSession();
  return NextResponse.json(
    {
      id: session.id,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
    },
    { status: 201 }
  );
}
