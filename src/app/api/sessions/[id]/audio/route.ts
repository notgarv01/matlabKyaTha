import { NextResponse } from "next/server";
import {
  transcribeWithGeminiAudio,
  transcribeWithWisprFlow,
} from "@/lib/ai-provider";
import { getSession, updateSession } from "@/lib/session-store";

const MAX_BASE64_LENGTH = 25 * 1024 * 1024; // 25MB limit aligned with Wispr Flow spec

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = getSession(id);
  if (!session) {
    return NextResponse.json(
      { error: "Session not found or expired." },
      { status: 404 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    wavBase64?: string;
    browserTranscript?: string;
    wisprKeyOverride?: string;
    geminiKeyOverride?: string;
    languageHint?: string;
  } | null;

  if (!body) {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (body.wavBase64 && body.wavBase64.length > MAX_BASE64_LENGTH) {
    return NextResponse.json(
      {
        error:
          "Recording exceeds the 25MB size limit. Please keep narration under 6 minutes.",
      },
      { status: 413 }
    );
  }

  let finalTranscript = (body.browserTranscript ?? "").trim();
  let source: "wispr-flow" | "gemini-audio" | "browser-speech" | "manual" =
    finalTranscript ? "browser-speech" : "manual";
  let sttWarning: string | null = null;

  if (body.wavBase64) {
    // 1. Try Wispr Flow Voice API first when configured
    try {
      const wisprResult = await transcribeWithWisprFlow({
        wavBase64: body.wavBase64,
        apiKeyOverride: body.wisprKeyOverride,
        languageHint: body.languageHint,
      });
      if (wisprResult && wisprResult.text) {
        finalTranscript = wisprResult.text;
        source = "wispr-flow";
      }
    } catch (err) {
      sttWarning =
        err instanceof Error
          ? err.message
          : "Wispr Flow unavailable; trying Gemini Audio.";
    }

    // 2. Fallback to Gemini 2.5 Flash native audio transcription (works in Brave/all browsers)
    if (source !== "wispr-flow") {
      try {
        const geminiResult = await transcribeWithGeminiAudio({
          wavBase64: body.wavBase64,
          apiKeyOverride: body.geminiKeyOverride,
          languageHint: body.languageHint,
        });
        if (geminiResult && geminiResult.text) {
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
