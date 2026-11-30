"use client";

import React, { useState } from "react";
import {
  AlertCircle,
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
} from "lucide-react";
import AnalysisView from "@/components/AnalysisView";
import ApiKeyModal from "@/components/ApiKeyModal";
import ErrorBoundary from "@/components/ErrorBoundary";
import FollowUpChat from "@/components/FollowUpChat";
import ScreenshotUploader from "@/components/ScreenshotUploader";
import SpreadShowcase from "@/components/SpreadShowcase";
import VoiceRecorder from "@/components/VoiceRecorder";
import { useConversationSession } from "@/hooks/useConversationSession";
import { CONTEXT_PRESETS, OUTPUT_LANGUAGES } from "@/lib/constants";
import type { ContextPreset } from "@/lib/types";

const PRESET_ICONS: Record<
  ContextPreset,
  React.ComponentType<{ className?: string }>
> = {
  general: MessageSquare,
  college: GraduationCap,
  corporate: Briefcase,
  dating: Heart,
  roommate: HomeIcon,
};

export default function HomePage() {
  const [showKeyModal, setShowKeyModal] = useState(false);
  const s = useConversationSession();

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FFF8EC] text-[#14281D]">
        <header className="sticky top-0 z-30 border-b border-[#14281D]/12 bg-[#FFF8EC]/88 backdrop-blur-md">
          <div className="flex w-full items-center justify-between px-5 sm:px-8 lg:px-12 h-[70px]">
            <div className="flex items-center gap-3">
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
                  {s.anyLiveProviderActive ? "Live APIs Active" : "Demo Mode"}
                </span>
              </button>

              {(s.transcript || s.analysis || s.hasScreenshot || s.sessionId) && (
                <button
                  type="button"
                  onClick={s.handleDeleteSession}
                  className="ripen-btn inline-flex items-center gap-1.5 rounded-full bg-[#14281D] px-3.5 py-1.5 text-xs font-bold text-[#FFF8EC]"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[#BFE860]" />
                  <span className="hidden sm:inline">Clear Session</span>
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full px-5 sm:px-8 lg:px-12 py-6 sm:py-8 space-y-7">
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

          <section className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 rounded-[24px] border-[1.5px] border-[#14281D]/12 bg-white p-5 sm:p-6 shadow-[0_12px_36px_rgba(20,40,29,0.07)] space-y-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {CONTEXT_PRESETS.map((preset) => {
                    const Icon = PRESET_ICONS[preset.id];
                    const active = s.contextPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => s.setContextPreset(preset.id)}
                        className={`ripen-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border ${
                          active
                            ? "bg-[#14281D] text-[#FFF8EC] border-[#14281D]"
                            : "bg-[#FFF8EC] text-[#14281D] border-[#14281D]/15 hover:border-[#14281D]/45"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C5A3C]">
                    Explain In
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {OUTPUT_LANGUAGES.map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => s.setOutputLanguage(lang.id)}
                        className={`ripen-btn rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                          s.outputLanguage === lang.id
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

              <VoiceRecorder
                inputLanguage={s.inputSpeechLanguage}
                onInputLanguageChange={s.setInputSpeechLanguage}
                onLiveInterim={(text) => {
                  if (text) {
                    s.setTranscript(text);
                    s.setTranscriptSource("browser-speech");
                  }
                }}
                onTranscriptReady={s.handleTranscriptReady}
              />

              <div className="rounded-[18px] border-[1.5px] border-[#14281D]/15 bg-[#FFF8EC] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="transcript-editor"
                    className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#8C5A3C]"
                  >
                    Your Narration (Editable)
                  </label>
                  <div className="flex items-center gap-2">
                    {s.isTranscribingAudio && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#14281D]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>Transcribing speech...</span>
                      </span>
                    )}
                    {s.transcript && (
                      <span className="rounded-full bg-white border border-[#14281D]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#14281D]">
                        {s.transcriptSource}
                      </span>
                    )}
                  </div>
                </div>

                <textarea
                  id="transcript-editor"
                  rows={3}
                  value={s.transcript}
                  onChange={(e) => {
                    s.setTranscript(e.target.value);
                    if (s.transcriptSource !== "wispr-flow") {
                      s.setTranscriptSource("manual");
                    }
                  }}
                  placeholder="Bolkar ya likhkar situation explain karo... (e.g., Partner ne kaha 'haan dekh lunga', kal subah submission hai)"
                  className="w-full rounded-xl border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
                />

                <input
                  id="context-note"
                  type="text"
                  value={s.contextNote}
                  onChange={(e) => s.setContextNote(e.target.value)}
                  placeholder="Optional context: kaun bol raha tha? pehle kya hua?"
                  className="w-full rounded-xl border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2 text-xs text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
                />
              </div>

              <ScreenshotUploader
                onImageChange={s.handleImageChange}
                extractedText={s.extractedScreenshotText}
                onExtractedTextChange={s.setExtractedScreenshotText}
              />

              {s.errorBanner && (
                <div className="flex items-start gap-2 rounded-2xl border border-[#F4502E]/40 bg-[#FFF8EC] px-3.5 py-2.5 text-xs font-medium text-[#14281D]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#F4502E]" />
                  <div className="flex-1">{s.errorBanner}</div>
                </div>
              )}

              {s.infoToast && (
                <div className="rounded-2xl border border-[#14281D]/20 bg-[#BFE860]/35 px-3.5 py-2 text-xs font-bold text-[#14281D]">
                  {s.infoToast}
                </div>
              )}

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={s.isAnalyzing}
                  onClick={() => s.runAnalyze()}
                  className="ripen-btn flex flex-1 items-center justify-center gap-2 rounded-full bg-[#BFE860] px-6 py-3.5 text-sm sm:text-base font-bold text-[#14281D] shadow-[0_6px_24px_rgba(191,232,96,0.45)] disabled:opacity-60"
                >
                  {s.isAnalyzing ? (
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

                {s.analysis && (
                  <button
                    type="button"
                    onClick={s.handleDeleteSession}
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

            <div className="lg:col-span-7">
              {!s.analysis ? (
                <SpreadShowcase onSelectScenario={s.applySampleAndRun} />
              ) : (
                <div className="space-y-4">
                  <AnalysisView
                    analysis={s.analysis}
                    helpfulFeedback={s.helpfulFeedback}
                    onFeedback={s.handleFeedback}
                    onUseClarification={(q) =>
                      s.setFollowUpPrefill(`About "${q}" — `)
                    }
                  />
                  <FollowUpChat
                    followUps={s.followUps}
                    isLoading={s.isFollowUpLoading}
                    prefillText={s.followUpPrefill}
                    onSend={s.handleFollowUp}
                  />
                </div>
              )}
            </div>
          </section>
        </main>

        <ApiKeyModal
          isOpen={showKeyModal}
          onClose={() => setShowKeyModal(false)}
          wisprKey={s.wisprKeyOverride}
          onWisprKeyChange={s.setWisprKeyOverride}
          geminiKey={s.geminiKeyOverride}
          onGeminiKeyChange={s.setGeminiKeyOverride}
          serverProviders={s.serverProviders}
        />
      </div>
    </ErrorBoundary>
  );
}
