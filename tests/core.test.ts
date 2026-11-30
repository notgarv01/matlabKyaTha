import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createSession,
  deleteSession,
  ensureSessionRecord,
  getSession,
  updateSession,
} from "../src/lib/session-store.ts";
import {
  runRegionalFallbackAnalysis,
  runRegionalFallbackFollowUp,
} from "../src/services/regional-analyzer.ts";

describe("session-store invariants", () => {
  it("creates, updates, and permanently purges ephemeral sessions", () => {
    const s = createSession();
    assert.ok(s.id);
    assert.equal(getSession(s.id)?.id, s.id);

    const updated = updateSession(s.id, (curr) => ({
      ...curr,
      transcript: "Seri paakalam",
    }));
    assert.equal(updated?.transcript, "Seri paakalam");

    assert.equal(deleteSession(s.id), true);
    assert.equal(getSession(s.id), null);
  });

  it("recreates missing serverless session shells on demand and still allows deletion", () => {
    const recovered = ensureSessionRecord("cold-lambda-id");
    assert.equal(recovered.id, "cold-lambda-id");
    assert.equal(getSession("cold-lambda-id")?.id, "cold-lambda-id");

    assert.equal(deleteSession("cold-lambda-id"), true);
    assert.equal(getSession("cold-lambda-id"), null);
  });
});

describe("regional-analyzer invariants", () => {
  it("detects Tamil script/Tanglish and returns pronunciation + local reply", () => {
    const res = runRegionalFallbackAnalysis({
      transcript: "Teammate replied சரி பார்க்கலாம் konjam wait pannu",
      screenshotText: "",
      contextNote: "",
      preset: "college",
      outputLanguage: "english",
    });

    assert.match(res.detected_language, /Tamil/i);
    assert.ok(res.pronunciation_guide);
    assert.equal(res.possible_interpretations.length, 3);
    assert.equal(
      res.reply_options.some((r) => r.tone === "local" && Boolean(r.pronunciation)),
      true
    );
  });

  it("answers pronunciation follow-ups cleanly without guessing hidden intent", () => {
    const analysis = runRegionalFallbackAnalysis({
      transcript: "Baghu ya, pudhcha tu kar",
      screenshotText: "",
      contextNote: "Pune internship",
      preset: "corporate",
      outputLanguage: "english",
    });

    const answer = runRegionalFallbackFollowUp({
      question: "How do I pronounce this?",
      transcript: "Baghu ya, pudhcha tu kar",
      analysis,
    });
    assert.match(answer, /bah-ghoo yaa/i);
  });
});
