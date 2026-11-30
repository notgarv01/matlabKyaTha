import { NextResponse } from "next/server";
import { apiError, parseJsonBody, requireSession } from "@/lib/api-response";
import { deleteSession, updateSession } from "@/lib/session-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const check = requireSession(id);
  if ("response" in check) return check.response;
  const { session } = check;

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
  const body = await parseJsonBody<{ helpfulFeedback?: "up" | "down" | null }>(
    request
  );
  if (!body) return apiError("Invalid JSON body.");

  const updated = updateSession(id, (curr) => ({
    ...curr,
    helpfulFeedback:
      body.helpfulFeedback !== undefined
        ? body.helpfulFeedback
        : curr.helpfulFeedback,
  }));
  if (!updated) return apiError("Session not found or expired.", 404);

  return NextResponse.json({ ok: true, helpfulFeedback: updated.helpfulFeedback });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return NextResponse.json({ deleted: deleteSession(id) });
}
