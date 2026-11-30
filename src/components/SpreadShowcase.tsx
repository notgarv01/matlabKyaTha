"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { SAMPLE_SCENARIOS } from "@/lib/constants";
import type { SampleScenario } from "@/lib/types";

interface SpreadShowcaseProps {
  onSelectScenario: (scenario: SampleScenario) => void;
}

const CARD_ROTATIONS = ["-1.5deg", "1.5deg", "-1deg", "1.5deg"];

export default function SpreadShowcase({
  onSelectScenario,
}: SpreadShowcaseProps) {
  return (
    <div className="rounded-[24px] bg-[#14281D] text-[#FFF8EC] p-6 sm:p-8 shadow-[0_14px_40px_rgba(20,40,29,0.16)] space-y-6">
      <div className="space-y-2 max-w-xl">
        <span className="inline-block rounded-full bg-[#FFF8EC]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#BFE860]">
          Pan-India Regional Bridge • Tap Any Card
        </span>
        <h2 className="font-display text-2xl sm:text-4xl text-[#FFF8EC]">
          Unfamiliar script.{" "}
          <span className="text-[#BFE860]">Instant cultural clarity.</span>
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 py-2">
        {SAMPLE_SCENARIOS.map((scenario, idx) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onSelectScenario(scenario)}
            style={{
              transform: `rotate(${CARD_ROTATIONS[idx % CARD_ROTATIONS.length]})`,
            }}
            className="ripen-card group text-left rounded-[18px] border-[1.5px] border-[#14281D]/15 bg-white text-[#14281D] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.22)] hover:rotate-0 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#14281D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFF8EC]">
                  {scenario.languageTag}
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#BFE860] text-[#14281D]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <p className="font-display text-base font-semibold text-[#14281D]">
                {scenario.title}
              </p>

              <div className="rounded-xl bg-[#FFF8EC] border border-[#14281D]/12 px-3 py-2 text-xs font-medium text-[#14281D] whitespace-pre-line">
                {scenario.sampleChatText}
              </div>
              <p className="font-mono text-[10px] text-[#8C5A3C]">
                Pronounce: {scenario.pronunciationHint}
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

      <div className="grid gap-4 sm:grid-cols-3 border-t border-[#FFF8EC]/15 pt-5">
        <div>
          <p className="font-display text-2xl sm:text-3xl text-[#BFE860]">10+</p>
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
          <p className="font-display text-2xl sm:text-3xl text-[#BFE860]">0%</p>
          <p className="text-xs text-[#FFF8EC]/75">
            Mind-reading or fake certainty percentages
          </p>
        </div>
      </div>
    </div>
  );
}
