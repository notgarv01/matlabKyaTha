import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { apiError, parseJsonBody, requireSession } from "@/lib/api-response";
import { updateSession } from "@/lib/session-store";
import type { FollowUpTurn, OutputLanguage } from "@/lib/types";
import { answerFollowUp } from "@/services/ai-provider";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const check = requireSession(id);
  if ("response" in check) return check.response;
  const { session } = check;

  const body = await parseJsonBody<{
    question?: string;
    outputLanguage?: OutputLanguage;
    geminiKeyOverride?: string;
  }>(request);

  const question = body?.question?.trim();
  if (!question) return apiError("Please enter or speak a follow-up question.");

  const outputLanguage = body?.outputLanguage ?? session.outputLanguage;
  const result = await answerFollowUp({
    question,
    transcript: session.transcript,
    contextNote: session.contextNote,
    analysis: session.analysis,
    history: session.followUps,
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

  const updated = updateSession(id, (curr) => ({
    ...curr,
    followUps: [...curr.followUps, userTurn, assistantTurn],
  }));

  return NextResponse.json({
    userTurn,
    assistantTurn,
    engine: result.engine,
    followUps: updated?.followUps ?? [],
  });
}
