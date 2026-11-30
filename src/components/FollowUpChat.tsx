"use client";

import React, { useState } from "react";
import { Loader2, Mic, Send, Sparkles } from "lucide-react";
import type { FollowUpTurn } from "@/lib/types";

interface FollowUpChatProps {
  followUps: FollowUpTurn[];
  isLoading: boolean;
  prefillText?: string;
  onSend: (question: string) => Promise<void>;
}

const QUICK_FOLLOW_UPS = [
  "How do I pronounce this?",
  "Give a polite reply in their language",
  "What if this was said sarcastically?",
  "Explain in simple Hindi",
];

export default function FollowUpChat({
  followUps,
  isLoading,
  prefillText,
  onSend,
}: FollowUpChatProps) {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);

  React.useEffect(() => {
    if (prefillText) {
      setInput(prefillText);
    }
  }, [prefillText]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (!q || isLoading) return;
    setInput("");
    await onSend(q);
  }

  function handleVoiceFollowUp() {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = false;
    setIsListening(true);
    rec.onresult = (e) => {
      const spoken = e.results?.[0]?.[0]?.transcript ?? "";
      if (spoken) setInput((prev) => `${prev} ${spoken}`.trim());
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  }

  return (
    <section className="rounded-[22px] border-[1.5px] border-[#14281D]/12 bg-white p-5 shadow-[0_10px_30px_rgba(20,40,29,0.06)] space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-[#14281D]" />
        <h3 className="font-display text-lg font-semibold text-[#14281D]">
          Ask a follow-up (Voice or Text)
        </h3>
      </div>

      {/* Quick chips */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_FOLLOW_UPS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isLoading}
            onClick={() => onSend(q)}
            className="ripen-btn rounded-full border border-[#14281D]/15 bg-[#FFF8EC] px-3 py-1 text-[11px] font-semibold text-[#14281D] hover:border-[#14281D] disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation History */}
      {followUps.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {followUps.map((turn) => (
            <div
              key={turn.id}
              className={`rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-line ${
                turn.role === "user"
                  ? "ml-8 bg-[#14281D] text-[#FFF8EC] font-medium"
                  : "mr-4 bg-[#FFF8EC] border border-[#14281D]/12 text-[#14281D]"
              }`}
            >
              {turn.content}
            </div>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything else... e.g. 'Unka tone thoda strict lag raha tha'"
          className="flex-1 rounded-full border-[1.5px] border-[#14281D]/15 bg-[#FFF8EC] px-4 py-2.5 text-xs sm:text-sm text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
        />
        <button
          type="button"
          onClick={handleVoiceFollowUp}
          title="Speak follow-up"
          className={`ripen-btn rounded-full border-[1.5px] p-2.5 ${
            isListening
              ? "border-[#F4502E] bg-[#F4502E] text-white animate-pulse"
              : "border-[#14281D]/15 bg-[#FFF8EC] text-[#14281D]"
          }`}
        >
          <Mic className="h-4 w-4" />
        </button>
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="ripen-btn inline-flex items-center gap-1.5 rounded-full bg-[#BFE860] px-5 py-2.5 text-xs font-bold text-[#14281D] disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          <span>Ask</span>
        </button>
      </form>
    </section>
  );
}
