import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { answerFollowUp } from "@/lib/ai-provider";
import { getSession, updateSession } from "@/lib/session-store";
import type { FollowUpTurn, OutputLanguage } from "@/lib/types";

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
    question?: string;
    outputLanguage?: OutputLanguage;
    geminiKeyOverride?: string;
  } | null;

  const question = body?.question?.trim();
  if (!question) {
    return NextResponse.json(
      { error: "Please enter or speak a follow-up question." },
      { status: 400 }
    );
  }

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
