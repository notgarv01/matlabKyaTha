import { NextResponse } from "next/server";
import { analyzeConversation } from "@/lib/ai-provider";
import { getSession, updateSession } from "@/lib/session-store";
import type { ContextPreset, OutputLanguage } from "@/lib/types";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = getSession(id);
  if (!session) {
    return NextResponse.json({ error: "Session not found or expired." }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as {
    transcript?: string;
    contextNote?: string;
    contextPreset?: ContextPreset;
    outputLanguage?: OutputLanguage;
    extractedScreenshotText?: string;
    transcriptSource?:
      | "wispr-flow"
      | "gemini-audio"
      | "browser-speech"
      | "manual"
      | "sample";
    geminiKeyOverride?: string;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const transcript = (body.transcript ?? session.transcript).trim();
  const extractedText = (
    body.extractedScreenshotText ?? session.extractedScreenshotText
  ).trim();
  const contextNote = (body.contextNote ?? session.contextNote).trim();
  const preset = body.contextPreset ?? session.contextPreset;
  const outputLanguage = body.outputLanguage ?? session.outputLanguage;

  if (!transcript && !extractedText && !session.screenshotBase64) {
    return NextResponse.json(
      {
        error:
          "Please narrate what happened, paste the message, or attach a screenshot first.",
      },
      { status: 400 }
    );
  }

  const analysis = await analyzeConversation({
    transcript,
    screenshotBase64: session.screenshotBase64,
    screenshotMimeType: session.screenshotMimeType,
    extractedScreenshotText: extractedText,
    contextNote,
    preset,
    outputLanguage,
    geminiKeyOverride: body.geminiKeyOverride,
  });

  const updated = updateSession(id, (curr) => ({
    ...curr,
    transcript,
    transcriptSource: body.transcriptSource ?? curr.transcriptSource,
    contextNote,
    contextPreset: preset,
    outputLanguage,
    extractedScreenshotText: extractedText,
    analysis,
  }));

  return NextResponse.json({
    analysis: updated?.analysis,
    sessionId: id,
  });
}
