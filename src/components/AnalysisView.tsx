"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  ExternalLink,
  HelpCircle,
  Languages,
  MessageCircleQuestion,
  ShieldAlert,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { AnalysisResult, ReplyTone } from "@/lib/types";

interface AnalysisViewProps {
  analysis: AnalysisResult;
  helpfulFeedback: "up" | "down" | null;
  onFeedback: (vote: "up" | "down") => void;
  onUseClarification: (question: string) => void;
}

export default function AnalysisView({
  analysis,
  helpfulFeedback,
  onFeedback,
  onUseClarification,
}: AnalysisViewProps) {
  const [selectedTone, setSelectedTone] = useState<ReplyTone>(
    analysis.reply_options[0]?.tone ?? "chill"
  );
  const [copiedTone, setCopiedTone] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const activeReply =
    analysis.reply_options.find((r) => r.tone === selectedTone) ??
    analysis.reply_options[0];

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handleSpeakSummary() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      analysis.audio_summary_script || analysis.summary
    );
    const voices = window.speechSynthesis.getVoices();
    const indianVoice =
      voices.find((v) => v.lang.toLowerCase().includes("en-in")) ||
      voices.find((v) => v.lang.toLowerCase().includes("hi-in"));
    if (indianVoice) utterance.voice = indianVoice;
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function handleSpeakReply(text: string, langHint?: string | null) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = (langHint || "en-IN").toLowerCase();
    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === targetLang) ||
      voices.find((v) =>
        v.lang.toLowerCase().startsWith(targetLang.split("-")[0])
      );
    if (matched) utterance.voice = matched;
    utterance.lang = langHint || "en-IN";
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  }

  async function handleCopyReply(text: string, tone: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTone(tone);
      setTimeout(() => setCopiedTone(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  function handleCopyAndWhatsApp(text: string, tone: string) {
    handleCopyReply(text, tone);
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-4">
      {/* Dark Avocado Skin Top Banner + "Sun Bhai" Audio */}
      <div className="rounded-[22px] bg-[#14281D] text-[#FFF8EC] p-5 shadow-[0_12px_32px_rgba(20,40,29,0.14)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#BFE860] text-[#14281D]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#BFE860]">
                {analysis.detected_language} • Zero Mind-Reading
              </p>
              <p className="text-[11px] text-[#FFF8EC]/70">
                {analysis.engine === "gemini"
                  ? "Gemini Multimodal AI"
                  : analysis.engine === "openai"
                  ? "OpenAI Structured AI"
                  : "Pan-India Context Engine"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSpeakSummary}
            className="ripen-btn inline-flex items-center gap-1.5 rounded-full bg-[#BFE860] px-4 py-2 text-xs font-bold text-[#14281D] shadow-[0_4px_16px_rgba(191,232,96,0.35)]"
          >
            {isSpeaking ? (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>Stop Audio</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen Summary</span>
              </>
            )}
          </button>
        </div>

        {/* Regional Cultural & Pronunciation Bridge */}
        <div className="rounded-2xl bg-[#FFF8EC]/10 border border-[#FFF8EC]/15 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#BFE860]">
            <Languages className="h-3.5 w-3.5" />
            <span>Language &amp; Cultural Nuance</span>
          </div>
          <p className="text-xs leading-relaxed text-[#FFF8EC]/90">
            {analysis.cultural_nuance}
          </p>
          {analysis.pronunciation_guide && (
            <div className="rounded-xl bg-[#0B1912]/60 px-3 py-2 text-[11px] text-[#BFE860] font-mono">
              <strong className="text-[#FFF8EC] font-sans">How to pronounce: </strong>
              {analysis.pronunciation_guide}
            </div>
          )}
        </div>

        {/* 1. What was said (Facts only) right inside the signature dark card */}
        <div className="border-t border-[#FFF8EC]/15 pt-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#BFE860]" />
              <h3 className="font-display text-lg font-semibold text-[#FFF8EC]">
                1. What was actually said
              </h3>
            </div>
            <span className="rounded-full bg-[#FFF8EC]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#BFE860]">
              Observed Facts
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[#FFF8EC]/90">
            {analysis.summary}
          </p>
          <ul className="space-y-1 pt-1">
            {analysis.facts.map((fact, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-[#FFF8EC]/75"
              >
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#BFE860] shrink-0" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 2. Possible meanings (Crisp White Cards on Toast Cream) */}
      <section className="rounded-[22px] border-[1.5px] border-[#14281D]/12 bg-white p-5 shadow-[0_10px_30px_rgba(20,40,29,0.06)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#8C5A3C]" />
            <h3 className="font-display text-lg font-semibold text-[#14281D]">
              2. Possible meanings
            </h3>
          </div>
          <span className="rounded-full border border-[#8C5A3C]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8C5A3C]">
            Possibilities, Not Facts
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {analysis.possible_interpretations.map((item, idx) => (
            <div
              key={idx}
              className="ripen-card rounded-2xl border-[1.5px] border-[#14281D]/12 bg-[#FFF8EC] p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <span className="inline-block rounded-full bg-[#BFE860] px-2 py-0.5 text-[10px] font-bold text-[#14281D] mb-1.5">
                  Option {idx + 1}
                </span>
                <p className="font-display text-sm font-semibold text-[#14281D] mb-1">
                  {item.label}
                </p>
                <p className="text-xs text-[#14281D]/80 leading-relaxed">
                  {item.explanation}
                </p>
              </div>
              <div className="space-y-1 text-[11px] text-[#8C5A3C] border-t border-[#14281D]/10 pt-2">
                <p>
                  <strong className="text-[#14281D]">Clue:</strong>{" "}
                  {item.evidence_basis}
                </p>
                <p>
                  <strong className="text-[#F4502E]">Uncertainty:</strong>{" "}
                  {item.uncertainty_note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. What is unclear + 4. Calm Reply Drafts */}
      <div className="grid gap-4 xl:grid-cols-12">
        <section className="xl:col-span-5 rounded-[22px] border-[1.5px] border-[#14281D]/12 bg-white p-5 shadow-[0_10px_30px_rgba(20,40,29,0.06)] flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[#F4502E]" />
                <h3 className="font-display text-lg font-semibold text-[#14281D]">
                  3. Still unclear
                </h3>
              </div>
              <span className="rounded-full bg-[#F4502E]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#F4502E]">
                Gaps
              </span>
            </div>

            <ul className="space-y-2">
              {analysis.unclear_points.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-[#14281D]/80"
                >
                  <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#F4502E]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {analysis.clarification_question && (
            <div className="rounded-2xl bg-[#FFF8EC] border border-[#14281D]/12 p-3 space-y-2">
              <p className="text-xs text-[#14281D]">
                <strong className="text-[#8C5A3C]">Quick check: </strong>
                {analysis.clarification_question}
              </p>
              <button
                type="button"
                onClick={() =>
                  onUseClarification(analysis.clarification_question!)
                }
                className="ripen-btn inline-flex items-center gap-1 rounded-full bg-[#14281D] px-3 py-1.5 text-[11px] font-bold text-[#FFF8EC]"
              >
                <MessageCircleQuestion className="h-3.5 w-3.5 text-[#BFE860]" />
                <span>Answer in Follow-up</span>
              </button>
            </div>
          )}
        </section>

        <section className="xl:col-span-7 rounded-[22px] border-[1.5px] border-[#14281D]/12 bg-white p-5 shadow-[0_10px_30px_rgba(20,40,29,0.06)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#14281D]" />
              <h3 className="font-display text-lg font-semibold text-[#14281D]">
                4. What you can do &amp; reply drafts
              </h3>
            </div>
          </div>

          <ul className="space-y-1.5">
            {analysis.suggested_actions.map((act, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-[#14281D]/80"
              >
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#14281D] shrink-0" />
                <span>{act}</span>
              </li>
            ))}
          </ul>

          {analysis.reply_options.length > 0 && (
            <div className="rounded-2xl border border-[#14281D]/12 bg-[#FFF8EC] p-3.5 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {analysis.reply_options.map((opt) => (
                  <button
                    key={opt.tone}
                    type="button"
                    onClick={() => setSelectedTone(opt.tone)}
                    className={`ripen-btn rounded-full px-3 py-1 text-[11px] font-bold border ${
                      activeReply?.tone === opt.tone
                        ? "bg-[#14281D] text-[#FFF8EC] border-[#14281D]"
                        : "bg-white border-[#14281D]/15 text-[#14281D]"
                    }`}
                  >
                    {opt.tone_label}
                  </button>
                ))}
              </div>

              {activeReply && (
                <div className="rounded-xl bg-white border border-[#14281D]/12 p-3.5 space-y-2.5">
                  <p className="text-sm font-semibold text-[#14281D]">
                    &ldquo;{activeReply.message}&rdquo;
                  </p>
                  {activeReply.pronunciation && (
                    <div className="rounded-lg bg-[#FFF8EC] border border-[#14281D]/10 px-2.5 py-1.5 text-[11px] text-[#14281D] space-y-0.5">
                      <p>
                        <strong className="text-[#8C5A3C]">Say aloud: </strong>
                        <span className="font-mono">{activeReply.pronunciation}</span>
                      </p>
                      {activeReply.meaning_in_english && (
                        <p className="text-[#14281D]/75">
                          <strong className="text-[#8C5A3C]">Meaning: </strong>
                          {activeReply.meaning_in_english}
                        </p>
                      )}
                    </div>
                  )}
                  <p className="text-[11px] text-[#8C5A3C]">
                    Best when: {activeReply.when_to_use}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyReply(activeReply.message, activeReply.tone)
                      }
                      className="ripen-btn inline-flex items-center gap-1.5 rounded-full bg-[#BFE860] px-4 py-1.5 text-xs font-bold text-[#14281D]"
                    >
                      {copiedTone === activeReply.tone ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Reply</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleSpeakReply(
                          activeReply.message,
                          activeReply.tts_lang
                        )
                      }
                      className="ripen-btn inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#14281D]/20 bg-[#FFF8EC] px-3.5 py-1.5 text-xs font-bold text-[#14281D]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Hear It</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopyAndWhatsApp(
                          activeReply.message,
                          activeReply.tone
                        )
                      }
                      className="ripen-btn inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#14281D]/20 bg-white px-4 py-1.5 text-xs font-bold text-[#14281D]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Feedback */}
          <div className="pt-2 border-t border-[#14281D]/10 flex items-center justify-between">
            <span className="text-[11px] text-[#8C5A3C] font-medium">
              Did this clarify the conversation?
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onFeedback("up")}
                className={`ripen-btn inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold border ${
                  helpfulFeedback === "up"
                    ? "bg-[#BFE860] border-[#14281D] text-[#14281D]"
                    : "border-[#14281D]/15 text-[#14281D]"
                }`}
              >
                <ThumbsUp className="h-3 w-3" />
                <span>Yes</span>
              </button>
              <button
                type="button"
                onClick={() => onFeedback("down")}
                className={`ripen-btn inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold border ${
                  helpfulFeedback === "down"
                    ? "bg-[#14281D] border-[#14281D] text-[#FFF8EC]"
                    : "border-[#14281D]/15 text-[#8C5A3C]"
                }`}
              >
                <ThumbsDown className="h-3 w-3" />
                <span>Unclear</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
