import { NextResponse } from "next/server";
import { getSession } from "./session-store";
import type { SessionData } from "./types";

export function apiError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function parseJsonBody<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function requireSession(
  id: string
): { session: SessionData } | { response: NextResponse } {
  const session = getSession(id);
  if (!session) {
    return { response: apiError("Session not found or expired.", 404) };
  }
  return { session };
}
