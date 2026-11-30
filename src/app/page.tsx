"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  Heart,
  Home as HomeIcon,
  KeyRound,
  Loader2,
  MessageSquare,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import AnalysisView from "@/components/AnalysisView";
import FollowUpChat from "@/components/FollowUpChat";
import ScreenshotUploader from "@/components/ScreenshotUploader";
import VoiceRecorder from "@/components/VoiceRecorder";
import { SAMPLE_SCENARIOS } from "@/lib/samples";
import type {
  AnalysisResult,
  ContextPreset,
  FollowUpTurn,
  InputSpeechLanguage,
  OutputLanguage,
  SampleScenario,
} from "@/lib/types";

const PRESETS: Array<{
  id: ContextPreset;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "general", label: "Everyday", icon: MessageSquare },
  { id: "college", label: "College", icon: GraduationCap },
  { id: "corporate", label: "Work", icon: Briefcase },
  { id: "dating", label: "DMs", icon: Heart },
  { id: "roommate", label: "Flatmate", icon: HomeIcon },
];

const LANGUAGES: Array<{ id: OutputLanguage; label: string }> = [
  { id: "auto", label: "Auto" },
  { id: "english", label: "English" },
  { id: "hinglish", label: "Hinglish" },
  { id: "hindi", label: "Hindi" },
  { id: "marathi", label: "Marathi" },
  { id: "tamil", label: "Tamil" },
  { id: "telugu", label: "Telugu" },
  { id: "kannada", label: "Kannada" },
  { id: "bengali", label: "Bengali" },
];

export default function HomePage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [inputSpeechLanguage, setInputSpeechLanguage] =
    useState<InputSpeechLanguage>("en-IN");
  const [transcript, setTranscript] = useState("");
  const [transcriptSource, setTranscriptSource] = useState<
    "wispr-flow" | "gemini-audio" | "browser-speech" | "manual" | "sample"
  >("manual");
  const [contextNote, setContextNote] = useState("");
  const [contextPreset, setContextPreset] = useState<ContextPreset>("general");
  const [outputLanguage, setOutputLanguage] = useState<OutputLanguage>("auto");
  const [extractedScreenshotText, setExtractedScreenshotText] = useState("");
  const [hasScreenshot, setHasScreenshot] = useState(false);

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [followUps, setFollowUps] = useState<FollowUpTurn[]>([]);
  const [helpfulFeedback, setHelpfulFeedback] = useState<"up" | "down" | null>(
    null
  );
  const [followUpPrefill, setFollowUpPrefill] = useState<string | undefined>(
    undefined
  );

  const [isTranscribingWispr, setIsTranscribingWispr] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isFollowUpLoading, setIsFollowUpLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoToast, setInfoToast] = useState<string | null>(null);

  const [showKeyModal, setShowKeyModal] = useState(false);
  const [wisprKeyOverride, setWisprKeyOverride] = useState("");
  const [geminiKeyOverride, setGeminiKeyOverride] = useState("");
  const [serverProviders, setServerProviders] = useState<{
    wisprFlowConfigured: boolean;
    geminiConfigured: boolean;
    openaiConfigured: boolean;
  }>({
    wisprFlowConfigured: false,
    geminiConfigured: false,
    openaiConfigured: false,
  });

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.providers) setServerProviders(d.providers);
      })
      .catch(() => {});
  }, []);

  async function ensureSession(): Promise<string> {
    if (sessionId) return sessionId;
    const res = await fetch("/api/sessions", { method: "POST" });
    if (!res.ok) throw new Error("Could not create a temporary session.");
    const data = (await res.json()) as { id: string };
    setSessionId(data.id);
    return data.id;
  }

  async function handleTranscriptReady(
    browserTranscript: string,
    wavBase64: string | null
  ) {
    setErrorBanner(null);
    if (browserTranscript) {
      setTranscript(browserTranscript);
      setTranscriptSource("browser-speech");
    }

    const canTranscribeServer =
      Boolean(wavBase64) &&
      (serverProviders.wisprFlowConfigured ||
        serverProviders.geminiConfigured ||
        Boolean(wisprKeyOverride.trim()) ||
        Boolean(geminiKeyOverride.trim()));

    if (!canTranscribeServer || !wavBase64) {
      if (!browserTranscript) {
        setInfoToast(
          "Audio recorded! Add a Wispr Flow / Gemini key (or type below) if live browser speech was blocked."
        );
        setTimeout(() => setInfoToast(null), 5000);
      }
      return;
    }

    setIsTranscribingWispr(true);
    try {
      const sid = await ensureSession();
      const res = await fetch(`/api/sessions/${sid}/audio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wavBase64,
          browserTranscript,
          languageHint: inputSpeechLanguage,
          wisprKeyOverride: wisprKeyOverride.trim() || undefined,
          geminiKeyOverride: geminiKeyOverride.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        transcript?: string;
        transcriptSource?:
          | "wispr-flow"
          | "gemini-audio"
          | "browser-speech"
          | "manual";
        warning?: string | null;
      };
      if (data.transcript) {
        setTranscript(data.transcript);
        if (data.transcriptSource) setTranscriptSource(data.transcriptSource);
      }
      if (data.warning) {
        setInfoToast(data.warning);
        setTimeout(() => setInfoToast(null), 4000);
      }
    } catch {
      // Browser transcript remains editable
    } finally {
      setIsTranscribingWispr(false);
    }
  }

  async function handleImageChange(
    imageBase64: string | null,
    mimeType: string | null,
    extractedText: string
  ) {
    setHasScreenshot(Boolean(imageBase64));
    try {
      const sid = await ensureSession();
      await fetch(`/api/sessions/${sid}/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          extractedText,
          remove: !imageBase64,
        }),
      });
    } catch {
      // ignore if session hasn't started yet
    }
  }

  async function runAnalyze(override?: {
    transcript: string;
    contextNote: string;
    contextPreset: ContextPreset;
    extractedScreenshotText: string;
    transcriptSource:
      | "wispr-flow"
      | "gemini-audio"
      | "browser-speech"
      | "manual"
      | "sample";
  }) {
    const activeTranscript = override?.transcript ?? transcript;
    const activeNote = override?.contextNote ?? contextNote;
    const activePreset = override?.contextPreset ?? contextPreset;
    const activeChatText =
      override?.extractedScreenshotText ?? extractedScreenshotText;
    const activeSource = override?.transcriptSource ?? transcriptSource;

    setErrorBanner(null);
    if (!activeTranscript.trim() && !activeChatText.trim() && !hasScreenshot) {
      setErrorBanner(
        "Please speak, type what happened, or attach a chat screenshot first."
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const sid = await ensureSession();
      const res = await fetch(`/api/sessions/${sid}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: activeTranscript,
          contextNote: activeNote,
          contextPreset: activePreset,
          outputLanguage,
          extractedScreenshotText: activeChatText,
          transcriptSource: activeSource,
          geminiKeyOverride: geminiKeyOverride.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        analysis?: AnalysisResult;
        error?: string;
      };
      if (!res.ok || !data.analysis) {
        throw new Error(data.error || "Analysis failed. Please try again.");
      }
      setAnalysis(data.analysis);
      setFollowUps([]);
      setHelpfulFeedback(null);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Something went wrong. Retry."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleFollowUp(question: string) {
    if (!sessionId) return;
    setIsFollowUpLoading(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/follow-up`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          outputLanguage,
          geminiKeyOverride: geminiKeyOverride.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        followUps?: FollowUpTurn[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Follow-up failed.");
      if (data.followUps) setFollowUps(data.followUps);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Could not send follow-up."
      );
    } finally {
      setIsFollowUpLoading(false);
    }
  }

  async function handleFeedback(vote: "up" | "down") {
    setHelpfulFeedback(vote);
    if (!sessionId) return;
    await fetch(`/api/sessions/${sessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ helpfulFeedback: vote }),
    }).catch(() => {});
  }

  async function handleDeleteSession() {
    if (sessionId) {
      await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" }).catch(
        () => {}
      );
    }
    setSessionId(null);
    setTranscript("");
    setTranscriptSource("manual");
    setContextNote("");
    setExtractedScreenshotText("");
    setHasScreenshot(false);
    setAnalysis(null);
    setFollowUps([]);
    setHelpfulFeedback(null);
    setErrorBanner(null);
    setInfoToast("Session cleared immediately.");
    setTimeout(() => setInfoToast(null), 3000);
  }

  function applySampleAndRun(sample: SampleScenario) {
    setContextPreset(sample.preset);
    setInputSpeechLanguage(sample.inputSpeechLanguage);
    setTranscript(sample.transcript);
    setContextNote(sample.contextNote);
    setExtractedScreenshotText(sample.sampleChatText);
    setTranscriptSource("sample");
    runAnalyze({
      transcript: sample.transcript,
      contextNote: sample.contextNote,
      contextPreset: sample.preset,
      extractedScreenshotText: sample.sampleChatText,
      transcriptSource: "sample",
    });
  }

  const wisprReady =
    serverProviders.wisprFlowConfigured || Boolean(wisprKeyOverride.trim());
  const llmReady =
    serverProviders.geminiConfigured ||
    serverProviders.openaiConfigured ||
    Boolean(geminiKeyOverride.trim());

  const cardRotations = ["-1.5deg", "1.5deg", "-1deg", "1.5deg"];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8EC] text-[#14281D]">
      {/* Advocado Sticky Frosted Toast Header */}
      <header className="sticky top-0 z-30 border-b border-[#14281D]/12 bg-[#FFF8EC]/88 backdrop-blur-md">
        <div className="flex w-full items-center justify-between px-5 sm:px-8 lg:px-12 h-[70px]">
          <div className="flex items-center gap-3">
            {/* Signature weighted Fraunces wordmark */}
            <span className="font-display text-xl sm:text-2xl tracking-[-0.025em] text-[#14281D]">
              matlab kya th
              <span className="font-black text-[#14281D]">a</span>
              <span className="inline-block ml-0.5 text-[#F4502E] font-black">
                ?
              </span>
            </span>
            <span className="hidden md:inline-block rounded-full border border-[#8C5A3C]/35 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#8C5A3C]">
              Wispr Flow × Scaler
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowKeyModal(true)}
              className="ripen-btn inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-1.5 text-xs font-bold text-[#14281D] hover:border-[#14281D]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#8C5A3C]" />
              <span>
                {wisprReady || llmReady ? "Live APIs Active" : "Demo Mode"}
              </span>
            </button>

            {(transcript || analysis || hasScreenshot || sessionId) && (
              <button
                type="button"
                onClick={handleDeleteSession}
                className="ripen-btn inline-flex items-center gap-1.5 rounded-full bg-[#14281D] px-3.5 py-1.5 text-xs font-bold text-[#FFF8EC]"
              >
                <Trash2 className="h-3.5 w-3.5 text-[#BFE860]" />
                <span className="hidden sm:inline">Clear Session</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Full-Width Advocado Body */}
      <main className="flex-1 w-full px-5 sm:px-8 lg:px-12 py-6 sm:py-8 space-y-7">
        {/* Hero Headline Strip */}
        <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#14281D]/12 pb-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-block rounded-full border-[1.5px] border-[#8C5A3C]/35 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#8C5A3C]">
              Speak → Understand → Clarify → Respond
            </span>
            <h1 className="font-display text-3xl sm:text-5xl text-[#14281D] leading-[1.06]">
              Don&apos;t know the script?{" "}
              <em className="lime-underline">Decode any</em> Indian chat.
            </h1>
          </div>
          <p className="max-w-md text-sm sm:text-base text-[#14281D]/72 leading-relaxed">
            Speak or paste in{" "}
            <strong className="text-[#14281D]">
              Tamil, Marathi, Kannada, Telugu, Bengali, Hindi, or English
            </strong>
            . Get cultural nuance, phonetic pronunciation, and calm replies in
            your language.
          </p>
        </section>

        {/* THE HALVE: Signature Asymmetric Full-Width Split (Light White Card vs Dark Skin Card) */}
        <section className="grid gap-6 lg:grid-cols-12 items-start">
          {/* LEFT HALF: Crisp White Elevated Input Card (5 cols) */}
          <div className="lg:col-span-5 rounded-[24px] border-[1.5px] border-[#14281D]/12 bg-white p-5 sm:p-6 shadow-[0_12px_36px_rgba(20,40,29,0.07)] space-y-4">
            {/* Context + Language Pill Strip */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => {
                  const Icon = p.icon;
                  const active = contextPreset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setContextPreset(p.id)}
                      className={`ripen-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border ${
                        active
                          ? "bg-[#14281D] text-[#FFF8EC] border-[#14281D]"
                          : "bg-[#FFF8EC] text-[#14281D] border-[#14281D]/15 hover:border-[#14281D]/45"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C5A3C]">
                  Explain In
                </span>
                <div className="flex flex-wrap gap-1">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => setOutputLanguage(lang.id)}
                      className={`ripen-btn rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                        outputLanguage === lang.id
                          ? "bg-[#BFE860] text-[#14281D] border-[#14281D]"
                          : "bg-[#FFF8EC] text-[#14281D]/70 border-[#14281D]/12 hover:text-[#14281D]"
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Voice Console */}
            <VoiceRecorder
              inputLanguage={inputSpeechLanguage}
              onInputLanguageChange={setInputSpeechLanguage}
              onLiveInterim={(text) => {
                if (text) {
                  setTranscript(text);
                  setTranscriptSource("browser-speech");
                }
              }}
              onTranscriptReady={handleTranscriptReady}
            />

            {/* Editable Transcript + Context Note */}
            <div className="rounded-[18px] border-[1.5px] border-[#14281D]/15 bg-[#FFF8EC] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="transcript-editor"
                  className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#8C5A3C]"
                >
                  Your Narration (Editable)
                </label>
                <div className="flex items-center gap-2">
                  {isTranscribingWispr && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#14281D]">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span>Transcribing speech...</span>
                    </span>
                  )}
                  {transcript && (
                    <span className="rounded-full bg-white border border-[#14281D]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#14281D]">
                      {transcriptSource}
                    </span>
                  )}
                </div>
              </div>

              <textarea
                id="transcript-editor"
                rows={3}
                value={transcript}
                onChange={(e) => {
                  setTranscript(e.target.value);
                  if (transcriptSource !== "wispr-flow") {
                    setTranscriptSource("manual");
                  }
                }}
                placeholder="Bolkar ya likhkar situation explain karo... (e.g., Partner ne kaha 'haan dekh lunga', kal subah submission hai)"
                className="w-full rounded-xl border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
              />

              <input
                id="context-note"
                type="text"
                value={contextNote}
                onChange={(e) => setContextNote(e.target.value)}
                placeholder="Optional context: kaun bol raha tha? pehle kya hua?"
                className="w-full rounded-xl border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2 text-xs text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
              />
            </div>

            {/* Optional Screenshot + PII Redaction */}
            <ScreenshotUploader
              onImageChange={handleImageChange}
              extractedText={extractedScreenshotText}
              onExtractedTextChange={setExtractedScreenshotText}
            />

            {errorBanner && (
              <div className="flex items-start gap-2 rounded-2xl border border-[#F4502E]/40 bg-[#FFF8EC] px-3.5 py-2.5 text-xs font-medium text-[#14281D]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#F4502E]" />
                <div className="flex-1">{errorBanner}</div>
              </div>
            )}

            {infoToast && (
              <div className="rounded-2xl border border-[#14281D]/20 bg-[#BFE860]/35 px-3.5 py-2 text-xs font-bold text-[#14281D]">
                {infoToast}
              </div>
            )}

            {/* Primary Lime Pill CTA */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => runAnalyze()}
                className="ripen-btn flex flex-1 items-center justify-center gap-2 rounded-full bg-[#BFE860] px-6 py-3.5 text-sm sm:text-base font-bold text-[#14281D] shadow-[0_6px_24px_rgba(191,232,96,0.45)] disabled:opacity-60"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Decoding facts &amp; possibilities...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Matlab Kya Tha? — Decode</span>
                  </>
                )}
              </button>

              {analysis && (
                <button
                  type="button"
                  onClick={handleDeleteSession}
                  className="ripen-btn inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#14281D]/15 bg-[#FFF8EC] px-4 py-3.5 text-xs font-bold text-[#14281D]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] font-medium text-[#8C5A3C]">
              <Shield className="h-3.5 w-3.5 shrink-0" />
              <span>
                30-min ephemeral session • Zero inbox access • Never auto-sends
              </span>
            </div>
          </div>

          {/* RIGHT HALF: Advocado Signature Dark Forest "Spread" Panel or Live Breakdown (7 cols) */}
          <div className="lg:col-span-7">
            {!analysis ? (
              <div className="rounded-[24px] bg-[#14281D] text-[#FFF8EC] p-6 sm:p-8 shadow-[0_14px_40px_rgba(20,40,29,0.16)] space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-2 max-w-xl">
                    <span className="inline-block rounded-full bg-[#FFF8EC]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#BFE860]">
                      Pan-India Regional Bridge • Tap Any Card
                    </span>
                    <h2 className="font-display text-2xl sm:text-4xl text-[#FFF8EC]">
                      Unfamiliar script.{" "}
                      <span className="text-[#BFE860]">
                        Instant cultural clarity.
                      </span>
                    </h2>
                  </div>
                </div>

                {/* THE SPREAD: Fanned Organic Cards */}
                <div className="grid gap-4 sm:grid-cols-2 py-2">
                  {SAMPLE_SCENARIOS.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => applySampleAndRun(s)}
                      style={{
                        transform: `rotate(${cardRotations[idx % cardRotations.length]})`,
                      }}
                      className="ripen-card group text-left rounded-[18px] border-[1.5px] border-[#14281D]/15 bg-white text-[#14281D] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.22)] hover:rotate-0 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#14281D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFF8EC]">
                            {s.languageTag}
                          </span>
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#BFE860] text-[#14281D]">
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </div>

                        <p className="font-display text-base font-semibold text-[#14281D]">
                          {s.title}
                        </p>

                        <div className="rounded-xl bg-[#FFF8EC] border border-[#14281D]/12 px-3 py-2 text-xs font-medium text-[#14281D] whitespace-pre-line">
                          {s.sampleChatText}
                        </div>
                        <p className="font-mono text-[10px] text-[#8C5A3C]">
                          Pronounce: {s.pronunciationHint}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] font-bold text-[#8C5A3C]">
                          Click to decode &amp; hear reply
                        </span>
                        <span className="rounded-full bg-[#BFE860] px-2.5 py-0.5 text-[10px] font-bold text-[#14281D]">
                          Try it →
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Advocado Numbers Strip */}
                <div className="grid gap-4 sm:grid-cols-3 border-t border-[#FFF8EC]/15 pt-5">
                  <div>
                    <p className="font-display text-2xl sm:text-3xl text-[#BFE860]">
                      10+
                    </p>
                    <p className="text-xs text-[#FFF8EC]/75">
                      Indian languages &amp; code-mixed regional scripts supported
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-2xl sm:text-3xl text-[#BFE860]">
                      Voice + Text
                    </p>
                    <p className="text-xs text-[#FFF8EC]/75">
                      Phonetic pronunciation + native audio playback before replying
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-2xl sm:text-3xl text-[#BFE860]">
                      0%
                    </p>
                    <p className="text-xs text-[#FFF8EC]/75">
                      Mind-reading or fake certainty percentages
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <AnalysisView
                  analysis={analysis}
                  helpfulFeedback={helpfulFeedback}
                  onFeedback={handleFeedback}
                  onUseClarification={(q) =>
                    setFollowUpPrefill(`About "${q}" — `)
                  }
                />
                <FollowUpChat
                  followUps={followUps}
                  isLoading={isFollowUpLoading}
                  prefillText={followUpPrefill}
                  onSend={handleFollowUp}
                />
              </div>
            )}
          </div>
        </section>
      </main>

      {/* API Keys Drawer / Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14281D]/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[24px] border-[1.5px] border-[#14281D]/15 bg-[#FFF8EC] p-6 shadow-2xl space-y-4 text-[#14281D]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#14281D]">
                Voice &amp; AI Engine Settings
              </h3>
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="rounded-full p-1.5 text-[#8C5A3C] hover:bg-[#14281D]/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[#14281D]/75 leading-relaxed">
              Works out-of-the-box in Demo Mode (Browser Speech + Local Hinglish
              Engine). Add keys in{" "}
              <code className="bg-white border border-[#14281D]/15 px-1.5 py-0.5 rounded font-mono text-[#14281D]">
                .env.local
              </code>{" "}
              or paste temporarily below:
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#14281D] mb-1">
                  Wispr Flow API Key{" "}
                  {serverProviders.wisprFlowConfigured && (
                    <span className="text-[#8C5A3C]">(Configured in env)</span>
                  )}
                </label>
                <input
                  type="password"
                  value={wisprKeyOverride}
                  onChange={(e) => setWisprKeyOverride(e.target.value)}
                  placeholder="Optional Bearer token from platform.wisprflow.ai"
                  className="w-full rounded-xl border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2 text-xs text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14281D] mb-1">
                  Gemini API Key{" "}
                  {serverProviders.geminiConfigured && (
                    <span className="text-[#8C5A3C]">(Configured in env)</span>
                  )}
                </label>
                <input
                  type="password"
                  value={geminiKeyOverride}
                  onChange={(e) => setGeminiKeyOverride(e.target.value)}
                  placeholder="Optional AIza... or AQ.... key for Gemini 2.5 Flash + Vision"
                  className="w-full rounded-xl border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2 text-xs text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="ripen-btn rounded-full bg-[#BFE860] px-5 py-2 text-xs font-bold text-[#14281D]"
              >
                Save &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
