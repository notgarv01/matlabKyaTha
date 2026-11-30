"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { blobTo16kHzWavBase64, formatDuration } from "@/lib/audio-utils";
import type { InputSpeechLanguage } from "@/lib/types";

const SPEECH_LANGUAGES: Array<{ id: InputSpeechLanguage; label: string }> = [
  { id: "en-IN", label: "Indian English / Mix" },
  { id: "ta-IN", label: "Tamil (தமிழ்)" },
  { id: "mr-IN", label: "Marathi (मराठी)" },
  { id: "kn-IN", label: "Kannada (ಕನ್ನಡ)" },
  { id: "te-IN", label: "Telugu (తెలుగు)" },
  { id: "bn-IN", label: "Bengali (বাংলা)" },
  { id: "gu-IN", label: "Gujarati (ગુજરાતી)" },
  { id: "ml-IN", label: "Malayalam (മലയാളം)" },
  { id: "pa-IN", label: "Punjabi (ਪੰਜਾਬੀ)" },
  { id: "hi-IN", label: "Hindi (हिन्दी)" },
];

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceRecorderProps {
  inputLanguage: InputSpeechLanguage;
  onInputLanguageChange: (lang: InputSpeechLanguage) => void;
  onTranscriptReady: (
    transcript: string,
    wavBase64: string | null,
    audioUrl: string | null,
    durationSec: number
  ) => void;
  onLiveInterim?: (text: string) => void;
  maxSeconds?: number;
}

export default function VoiceRecorder({
  inputLanguage,
  onInputLanguageChange,
  onTranscriptReady,
  onLiveInterim,
  maxSeconds = 180,
}: VoiceRecorderProps) {
  const [status, setStatus] = useState<
    "idle" | "requesting" | "recording" | "paused" | "recorded"
  >("idle");
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(new Array(20).fill(14));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalSpeechRef = useRef<string>("");
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const secondsRef = useRef(0);

  useEffect(() => {
    secondsRef.current = seconds;
  }, [seconds]);

  useEffect(() => {
    return () => {
      cleanupResources();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function cleanupResources() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
  }

  function startVisualizer(stream: MediaStream) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    analyserRef.current = analyser;

    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      const next: number[] = [];
      for (let i = 0; i < 20; i++) {
        const val = data[i % data.length] ?? 0;
        next.push(Math.max(12, Math.min(100, Math.round((val / 255) * 100))));
      }
      setLevels(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();
  }

  function startSpeechRecognition() {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    try {
      const rec = new SpeechRec();
      rec.lang = inputLanguage;
      rec.continuous = true;
      rec.interimResults = true;
      finalSpeechRef.current = "";

      rec.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          const text = item[0]?.transcript ?? "";
          if (item.isFinal) {
            finalSpeechRef.current = `${finalSpeechRef.current} ${text}`.trim();
          } else {
            interim += text;
          }
        }
        const combined = `${finalSpeechRef.current} ${interim}`.trim();
        onLiveInterim?.(combined);
      };

      rec.onerror = () => {
        // Silent fallback: MediaRecorder audio still works for Wispr Flow / manual edit
      };

      rec.start();
      recognitionRef.current = rec;
    } catch {
      // Browser speech recognition unavailable
    }
  }

  async function startRecording() {
    setErrorMsg(null);
    setWarningMsg(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        "Microphone capture is not supported in this browser. You can type or paste your situation directly below."
      );
      return;
    }

    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      setSeconds(0);

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        cleanupResources();
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const dur = secondsRef.current;

        if (blob.size < 400 || dur < 1) {
          setStatus("idle");
          setWarningMsg(
            "No clear speech detected (recording too short). Please speak for at least 2 seconds or type below."
          );
          return;
        }

        if (dur < 3) {
          setWarningMsg(
            "Very short recording — you can add a bit more context in the text box before analysing."
          );
        }

        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setStatus("recorded");

        let wavBase64: string | null = null;
        try {
          wavBase64 = await blobTo16kHzWavBase64(blob);
        } catch {
          wavBase64 = null;
        }

        onTranscriptReady(
          finalSpeechRef.current.trim(),
          wavBase64,
          url,
          dur
        );
      };

      recorder.start(250);
      setStatus("recording");
      startVisualizer(stream);
      startSpeechRecognition();

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev + 1 >= maxSeconds) {
            stopRecording();
            return maxSeconds;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      cleanupResources();
      setStatus("idle");
      setErrorMsg(
        "Microphone permission was denied or unavailable. Allow mic access in your browser, or type/upload a screenshot instead."
      );
    }
  }

  function togglePause() {
    const rec = mediaRecorderRef.current;
    if (!rec) return;
    if (status === "recording" && rec.state === "recording") {
      rec.pause();
      if (timerRef.current) clearInterval(timerRef.current);
      setStatus("paused");
    } else if (status === "paused" && rec.state === "paused") {
      rec.resume();
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
      setStatus("recording");
    }
  }

  function stopRecording() {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
  }

  function cancelRecording() {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = null;
      if (mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    }
    cleanupResources();
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setSeconds(0);
    setLevels(new Array(20).fill(14));
    setStatus("idle");
    setWarningMsg(null);
    onLiveInterim?.("");
  }

  function toggleReplay() {
    if (!audioElRef.current) return;
    if (isPlaying) {
      audioElRef.current.pause();
      setIsPlaying(false);
    } else {
      audioElRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  }

  return (
    <div className="rounded-[18px] border-[1.5px] border-[#14281D]/15 bg-[#FFF8EC] p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-2.5 w-2.5 rounded-full ${
              status === "recording"
                ? "bg-[#F4502E] animate-pulse"
                : status === "paused"
                ? "bg-[#8C5A3C]"
                : status === "recorded"
                ? "bg-[#14281D]"
                : "bg-[#14281D]/25"
            }`}
          />
          <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#8C5A3C]">
            {status === "idle" && "Voice Console • Any Indian Language"}
            {status === "requesting" && "Allow microphone access..."}
            {status === "recording" && "Listening — bolte raho..."}
            {status === "paused" && "Recording paused"}
            {status === "recorded" && "Voice note ready"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {status === "idle" && (
            <select
              aria-label="Spoken input language"
              value={inputLanguage}
              onChange={(e) =>
                onInputLanguageChange(e.target.value as InputSpeechLanguage)
              }
              className="rounded-full border border-[#14281D]/20 bg-white px-2.5 py-1 text-[11px] font-bold text-[#14281D] focus:border-[#14281D] focus:outline-none"
            >
              {SPEECH_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  Speak: {l.label}
                </option>
              ))}
            </select>
          )}
          {(status === "recording" || status === "paused" || status === "recorded") && (
            <span className="font-mono text-[11px] font-semibold text-[#14281D] bg-white border border-[#14281D]/15 px-2.5 py-0.5 rounded-full">
              {formatDuration(seconds)} / {formatDuration(maxSeconds)}
            </span>
          )}
        </div>
      </div>

      {/* Live Waveform */}
      {(status === "recording" || status === "paused") && (
        <div className="mb-3 flex h-12 items-center justify-center gap-1 rounded-xl border border-[#14281D]/15 bg-[#14281D] px-4">
          {levels.map((lvl, idx) => (
            <span
              key={idx}
              className="ripen-btn w-1.5 rounded-full"
              style={{
                height: status === "paused" ? "18%" : `${lvl}%`,
                backgroundColor: idx % 3 === 0 ? "#BFE860" : "#FFF8EC",
                opacity: status === "paused" ? 0.4 : idx % 3 === 0 ? 1 : 0.78,
              }}
            />
          ))}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {status === "idle" && (
          <button
            type="button"
            onClick={startRecording}
            className="ripen-btn group flex w-full items-center gap-3.5 rounded-full bg-[#BFE860] px-4 py-2.5 text-left text-[#14281D] shadow-[0_6px_22px_rgba(191,232,96,0.4)]"
          >
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14281D] text-[#BFE860]">
              <span className="mic-breath-ring absolute inset-0 rounded-full bg-[#14281D]" />
              <Mic className="relative h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-[#14281D]">
                Tap to Speak in Any Language
              </span>
              <span className="block truncate text-[11px] font-medium text-[#14281D]/70">
                &ldquo;Tamil, Marathi, Kannada, Telugu, Hindi, or English...&rdquo;
              </span>
            </div>
            <span className="hidden sm:inline-block rounded-full bg-[#14281D]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#14281D]">
              16kHz WAV
            </span>
          </button>
        )}

        {(status === "recording" || status === "paused") && (
          <>
            <button
              type="button"
              onClick={stopRecording}
              className="ripen-btn flex flex-1 items-center justify-center gap-2 rounded-full bg-[#BFE860] px-5 py-2.5 text-sm font-bold text-[#14281D] shadow-[0_6px_20px_rgba(191,232,96,0.35)]"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Done Speaking</span>
            </button>
            <button
              type="button"
              onClick={togglePause}
              className="ripen-btn flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#14281D]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#14281D]"
              title={status === "paused" ? "Resume" : "Pause"}
            >
              {status === "paused" ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
              <span>{status === "paused" ? "Resume" : "Pause"}</span>
            </button>
            <button
              type="button"
              onClick={cancelRecording}
              className="ripen-btn flex items-center justify-center gap-1 rounded-full border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#8C5A3C]"
              title="Cancel recording"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cancel</span>
            </button>
          </>
        )}

        {status === "recorded" && audioUrl && (
          <div className="flex w-full items-center justify-between gap-2 rounded-full bg-white border-[1.5px] border-[#14281D]/15 px-3 py-2">
            <audio
              ref={audioElRef}
              src={audioUrl}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
            <button
              type="button"
              onClick={toggleReplay}
              className="ripen-btn inline-flex items-center gap-1.5 rounded-full bg-[#BFE860] px-3.5 py-1.5 text-xs font-bold text-[#14281D]"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span>{isPlaying ? "Pause Replay" : "Replay Audio"}</span>
            </button>
            <button
              type="button"
              onClick={startRecording}
              className="ripen-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[#14281D]/70 hover:text-[#14281D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Re-record</span>
            </button>
          </div>
        )}
      </div>

      {warningMsg && (
        <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-white border border-[#8C5A3C]/30 px-3 py-2 text-xs text-[#14281D]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#8C5A3C]" />
          <span>{warningMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-white border border-[#F4502E]/40 px-3 py-2 text-xs text-[#14281D]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#F4502E]" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
