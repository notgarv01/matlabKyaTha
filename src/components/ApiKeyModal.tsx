"use client";

import React from "react";
import { X } from "lucide-react";
import type { ProviderCapabilities } from "@/lib/types";

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  wisprKey: string;
  onWisprKeyChange: (val: string) => void;
  geminiKey: string;
  onGeminiKeyChange: (val: string) => void;
  serverProviders: ProviderCapabilities;
}

export default function ApiKeyModal({
  isOpen,
  onClose,
  wisprKey,
  onWisprKeyChange,
  geminiKey,
  onGeminiKeyChange,
  serverProviders,
}: ApiKeyModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14281D]/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[24px] border-[1.5px] border-[#14281D]/15 bg-[#FFF8EC] p-6 shadow-2xl space-y-4 text-[#14281D]">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-[#14281D]">
            Voice &amp; AI Engine Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#8C5A3C] hover:bg-[#14281D]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-[#14281D]/75 leading-relaxed">
          Works out-of-the-box in Demo Mode (Browser Speech + Pan-India Context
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
              value={wisprKey}
              onChange={(e) => onWisprKeyChange(e.target.value)}
              placeholder="Optional fl-... token from platform.wisprflow.ai"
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
              value={geminiKey}
              onChange={(e) => onGeminiKeyChange(e.target.value)}
              placeholder="Optional AIza... or AQ.... key for Gemini Flash + Vision"
              className="w-full rounded-xl border-[1.5px] border-[#14281D]/15 bg-white px-3.5 py-2 text-xs text-[#14281D] placeholder:text-[#14281D]/45 focus:border-[#14281D] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="ripen-btn rounded-full bg-[#BFE860] px-5 py-2 text-xs font-bold text-[#14281D]"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
}
