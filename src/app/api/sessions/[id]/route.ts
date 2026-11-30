import { NextResponse } from "next/server";
import { deleteSession, getSession, updateSession } from "@/lib/session-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = getSession(id);
  if (!session) {
    return NextResponse.json({ error: "Session not found or expired." }, { status: 404 });
  }
  return NextResponse.json({
    id: session.id,
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
    transcript: session.transcript,
    transcriptSource: session.transcriptSource,
    contextNote: session.contextNote,
    contextPreset: session.contextPreset,
    outputLanguage: session.outputLanguage,
    hasScreenshot: Boolean(session.screenshotBase64),
    extractedScreenshotText: session.extractedScreenshotText,
    analysis: session.analysis,
    followUps: session.followUps,
    helpfulFeedback: session.helpfulFeedback,
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    helpfulFeedback?: "up" | "down" | null;
  };
  const updated = updateSession(id, (curr) => ({
    ...curr,
    helpfulFeedback:
      body.helpfulFeedback !== undefined
        ? body.helpfulFeedback
        : curr.helpfulFeedback,
  }));
  if (!updated) {
    return NextResponse.json({ error: "Session not found or expired." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, helpfulFeedback: updated.helpfulFeedback });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const removed = deleteSession(id);
  return NextResponse.json({ deleted: removed });
}
