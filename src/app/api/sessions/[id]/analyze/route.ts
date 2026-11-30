import { NextResponse } from "next/server";
import { apiError, parseJsonBody } from "@/lib/api-response";
import { ensureSessionRecord, updateSession } from "@/lib/session-store";
import type {
  ContextPreset,
  OutputLanguage,
  TranscriptSource,
} from "@/lib/types";
import { analyzeConversation } from "@/services/ai-provider";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = ensureSessionRecord(id);

  const body = await parseJsonBody<{
    transcript?: string;
    contextNote?: string;
    contextPreset?: ContextPreset;
    outputLanguage?: OutputLanguage;
    extractedScreenshotText?: string;
    screenshotBase64?: string | null;
    screenshotMimeType?: string | null;
    transcriptSource?: TranscriptSource;
    geminiKeyOverride?: string;
  }>(request);

  if (!body) return apiError("Invalid request payload.");

  const transcript = (body.transcript ?? session.transcript).trim();
  const extractedText = (
    body.extractedScreenshotText ?? session.extractedScreenshotText
  ).trim();
  const contextNote = (body.contextNote ?? session.contextNote).trim();
  const preset = body.contextPreset ?? session.contextPreset;
  const outputLanguage = body.outputLanguage ?? session.outputLanguage;
  const screenshotBase64 =
    body.screenshotBase64 !== undefined
      ? body.screenshotBase64
      : session.screenshotBase64;
  const screenshotMimeType =
    body.screenshotMimeType !== undefined
      ? body.screenshotMimeType
      : session.screenshotMimeType;

  if (!transcript && !extractedText && !screenshotBase64) {
    return apiError(
      "Please narrate what happened, paste the message, or attach a screenshot first."
    );
  }

  const analysis = await analyzeConversation({
    transcript,
    screenshotBase64,
    screenshotMimeType,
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
    screenshotBase64,
    screenshotMimeType,
    extractedScreenshotText: extractedText,
    analysis,
  }));

  return NextResponse.json({
    analysis: updated?.analysis ?? analysis,
    sessionId: id,
  });
}
