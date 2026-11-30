import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { apiError, parseJsonBody } from "@/lib/api-response";
import { ensureSessionRecord, updateSession } from "@/lib/session-store";
import type {
  AnalysisResult,
  FollowUpTurn,
  OutputLanguage,
} from "@/lib/types";
import { answerFollowUp } from "@/services/ai-provider";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = ensureSessionRecord(id);

  const body = await parseJsonBody<{
    question?: string;
    outputLanguage?: OutputLanguage;
    geminiKeyOverride?: string;
    transcript?: string;
    contextNote?: string;
    analysis?: AnalysisResult | null;
    history?: FollowUpTurn[];
  }>(request);

  const question = body?.question?.trim();
  if (!question) return apiError("Please enter or speak a follow-up question.");

  const outputLanguage = body?.outputLanguage ?? session.outputLanguage;
  const effectiveTranscript = body?.transcript ?? session.transcript;
  const effectiveNote = body?.contextNote ?? session.contextNote;
  const effectiveAnalysis = body?.analysis ?? session.analysis;
  const effectiveHistory =
    session.followUps.length > 0 ? session.followUps : (body?.history ?? []);

  const result = await answerFollowUp({
    question,
    transcript: effectiveTranscript,
    contextNote: effectiveNote,
    analysis: effectiveAnalysis,
    history: effectiveHistory,
    outputLanguage,
    geminiKeyOverride: body?.geminiKeyOverride,
  });

  const userTurn: FollowUpTurn = {
    id: randomUUID(),
    role: "user",
    content: question,
    createdAt: Date.now(),
  };

  const assistantTurn: FollowUpTurn = {
    id: randomUUID(),
    role: "assistant",
    content: result.reply,
    createdAt: Date.now(),
  };

  const nextHistory = [...effectiveHistory, userTurn, assistantTurn];
  updateSession(id, (curr) => ({
    ...curr,
    transcript: effectiveTranscript,
    contextNote: effectiveNote,
    analysis: effectiveAnalysis,
    followUps: nextHistory,
  }));

  return NextResponse.json({
    userTurn,
    assistantTurn,
    engine: result.engine,
    followUps: nextHistory,
  });
}
