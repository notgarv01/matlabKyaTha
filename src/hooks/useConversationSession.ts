"use client";

import { useEffect, useRef, useState } from "react";
import type {
  AnalysisResult,
  ContextPreset,
  FollowUpTurn,
  InputSpeechLanguage,
  OutputLanguage,
  ProviderCapabilities,
  SampleScenario,
  TranscriptSource,
} from "@/lib/types";

export function useConversationSession() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [inputSpeechLanguage, setInputSpeechLanguage] =
    useState<InputSpeechLanguage>("en-IN");
  const [transcript, setTranscript] = useState("");
  const [transcriptSource, setTranscriptSource] =
    useState<TranscriptSource>("manual");
  const [contextNote, setContextNote] = useState("");
  const [contextPreset, setContextPreset] = useState<ContextPreset>("general");
  const [outputLanguage, setOutputLanguage] = useState<OutputLanguage>("auto");
  const [extractedScreenshotText, setExtractedScreenshotText] = useState("");
  const [hasScreenshot, setHasScreenshot] = useState(false);
  const screenshotRef = useRef<{
    base64: string | null;
    mimeType: string | null;
  }>({ base64: null, mimeType: null });

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [followUps, setFollowUps] = useState<FollowUpTurn[]>([]);
  const [helpfulFeedback, setHelpfulFeedback] = useState<"up" | "down" | null>(
    null
  );
  const [followUpPrefill, setFollowUpPrefill] = useState<string | undefined>(
    undefined
  );

  const [isTranscribingAudio, setIsTranscribingAudio] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isFollowUpLoading, setIsFollowUpLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoToast, setInfoToast] = useState<string | null>(null);

  const [wisprKeyOverride, setWisprKeyOverride] = useState("");
  const [geminiKeyOverride, setGeminiKeyOverride] = useState("");
  const [serverProviders, setServerProviders] = useState<ProviderCapabilities>({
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

  function showToast(message: string, durationMs = 3500) {
    setInfoToast(message);
    setTimeout(() => setInfoToast(null), durationMs);
  }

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
        showToast(
          "Audio recorded! Add a Wispr Flow / Gemini key (or type below) if live browser speech was blocked.",
          5000
        );
      }
      return;
    }

    setIsTranscribingAudio(true);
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
        transcriptSource?: TranscriptSource;
        warning?: string | null;
      };
      if (data.transcript) {
        setTranscript(data.transcript);
        if (data.transcriptSource) setTranscriptSource(data.transcriptSource);
      }
      if (data.warning) showToast(data.warning, 4000);
    } catch {
      // Browser transcript remains editable
    } finally {
      setIsTranscribingAudio(false);
    }
  }

  async function handleImageChange(
    imageBase64: string | null,
    mimeType: string | null,
    extractedText: string
  ) {
    screenshotRef.current = { base64: imageBase64, mimeType };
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
      // Safe to ignore before analysis starts
    }
  }

  async function runAnalyze(override?: {
    transcript: string;
    contextNote: string;
    contextPreset: ContextPreset;
    extractedScreenshotText: string;
    transcriptSource: TranscriptSource;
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
          screenshotBase64: screenshotRef.current.base64 ?? undefined,
          screenshotMimeType: screenshotRef.current.mimeType ?? undefined,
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
    if (!analysis && !transcript.trim() && !sessionId) return;
    setIsFollowUpLoading(true);
    setErrorBanner(null);
    try {
      const sid = await ensureSession();
      const res = await fetch(`/api/sessions/${sid}/follow-up`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          outputLanguage,
          transcript,
          contextNote,
          analysis: analysis ?? undefined,
          history: followUps,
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
    screenshotRef.current = { base64: null, mimeType: null };
    setTranscript("");
    setTranscriptSource("manual");
    setContextNote("");
    setExtractedScreenshotText("");
    setHasScreenshot(false);
    setAnalysis(null);
    setFollowUps([]);
    setHelpfulFeedback(null);
    setErrorBanner(null);
    showToast("Session cleared immediately.", 3000);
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

  const anyLiveProviderActive =
    serverProviders.wisprFlowConfigured ||
    serverProviders.geminiConfigured ||
    serverProviders.openaiConfigured ||
    Boolean(wisprKeyOverride.trim()) ||
    Boolean(geminiKeyOverride.trim());

  return {
    sessionId,
    inputSpeechLanguage,
    setInputSpeechLanguage,
    transcript,
    setTranscript,
    transcriptSource,
    setTranscriptSource,
    contextNote,
    setContextNote,
    contextPreset,
    setContextPreset,
    outputLanguage,
    setOutputLanguage,
    extractedScreenshotText,
    setExtractedScreenshotText,
    hasScreenshot,
    analysis,
    followUps,
    helpfulFeedback,
    followUpPrefill,
    setFollowUpPrefill,
    isTranscribingAudio,
    isAnalyzing,
    isFollowUpLoading,
    errorBanner,
    infoToast,
    wisprKeyOverride,
    setWisprKeyOverride,
    geminiKeyOverride,
    setGeminiKeyOverride,
    serverProviders,
    anyLiveProviderActive,
    handleTranscriptReady,
    handleImageChange,
    runAnalyze,
    handleFollowUp,
    handleFeedback,
    handleDeleteSession,
    applySampleAndRun,
  };
}
