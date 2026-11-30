import { NextResponse } from "next/server";
import { apiError, parseJsonBody, requireSession } from "@/lib/api-response";
import { updateSession } from "@/lib/session-store";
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
  const check = requireSession(id);
  if ("response" in check) return check.response;
  const { session } = check;

  const body = await parseJsonBody<{
    transcript?: string;
    contextNote?: string;
    contextPreset?: ContextPreset;
    outputLanguage?: OutputLanguage;
    extractedScreenshotText?: string;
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

  if (!transcript && !extractedText && !session.screenshotBase64) {
    return apiError(
      "Please narrate what happened, paste the message, or attach a screenshot first."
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
