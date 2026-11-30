import { NextResponse } from "next/server";
import { apiError, parseJsonBody, requireSession } from "@/lib/api-response";
import { updateSession } from "@/lib/session-store";
import type { TranscriptSource } from "@/lib/types";
import {
  transcribeWithGeminiAudio,
  transcribeWithWisprFlow,
} from "@/services/ai-provider";

const MAX_BASE64_LENGTH = 25 * 1024 * 1024;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const check = requireSession(id);
  if ("response" in check) return check.response;

  const body = await parseJsonBody<{
    wavBase64?: string;
    browserTranscript?: string;
    wisprKeyOverride?: string;
    geminiKeyOverride?: string;
    languageHint?: string;
  }>(request);

  if (!body) return apiError("Invalid request payload.");

  if (body.wavBase64 && body.wavBase64.length > MAX_BASE64_LENGTH) {
    return apiError(
      "Recording exceeds the 25MB size limit. Please keep narration under 6 minutes.",
      413
    );
  }

  let finalTranscript = (body.browserTranscript ?? "").trim();
  let source: TranscriptSource = finalTranscript ? "browser-speech" : "manual";
  let sttWarning: string | null = null;

  if (body.wavBase64) {
    try {
      const wisprResult = await transcribeWithWisprFlow({
        wavBase64: body.wavBase64,
        apiKeyOverride: body.wisprKeyOverride,
        languageHint: body.languageHint,
      });
      if (wisprResult?.text) {
        finalTranscript = wisprResult.text;
        source = "wispr-flow";
      }
    } catch (err) {
      sttWarning =
        err instanceof Error
          ? err.message
          : "Wispr Flow unavailable; trying Gemini Audio.";
    }

    if (source !== "wispr-flow") {
      try {
        const geminiResult = await transcribeWithGeminiAudio({
          wavBase64: body.wavBase64,
          apiKeyOverride: body.geminiKeyOverride,
          languageHint: body.languageHint,
        });
        if (geminiResult?.text) {
          finalTranscript = geminiResult.text;
          source = "gemini-audio";
          sttWarning = null;
        }
      } catch (err) {
        if (!finalTranscript) {
          sttWarning =
            err instanceof Error
              ? err.message
              : "Voice transcription unavailable; please type or check your API key.";
        }
      }
    }
  }

  const updated = updateSession(id, (curr) => ({
    ...curr,
    transcript: finalTranscript || curr.transcript,
    transcriptSource: finalTranscript ? source : curr.transcriptSource,
  }));

  return NextResponse.json({
    transcript: updated?.transcript ?? "",
    transcriptSource: updated?.transcriptSource ?? null,
    warning: sttWarning,
  });
}
