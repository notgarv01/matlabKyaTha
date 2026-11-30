import type {
  AnalysisResult,
  ContextPreset,
  OutputLanguage,
} from "@/lib/types";
import { REGIONAL_PATTERNS } from "./regional-patterns.ts";

export function runRegionalFallbackAnalysis(params: {
  transcript: string;
  screenshotText: string;
  contextNote: string;
  preset: ContextPreset;
  outputLanguage: OutputLanguage;
}): AnalysisResult {
  const combined = [
    params.transcript.trim(),
    params.screenshotText.trim(),
    params.contextNote.trim(),
  ]
    .filter(Boolean)
    .join(" | ");

  const matched = REGIONAL_PATTERNS.find((p) => p.test.test(combined));

  if (matched) {
    return {
      detected_language: matched.detectedLanguage,
      cultural_nuance: matched.culturalNuance,
      pronunciation_guide: matched.pronunciationGuide,
      summary: matched.summary,
      facts: [
        ...matched.facts,
        params.transcript.trim()
          ? `Recorded input: "${params.transcript.trim().slice(0, 140)}${params.transcript.length > 140 ? "..." : ""}"`
          : "Based on the uploaded conversation snippet.",
      ],
      possible_interpretations: matched.interpretations,
      unclear_points: [
        ...matched.unclear,
        ...(params.contextNote.trim()
          ? []
          : ["Background context before this message was not fully provided."]),
      ],
      suggested_actions: matched.actions,
      reply_options: matched.replies,
      needs_clarification: !params.contextNote.trim(),
      clarification_question: matched.clarification,
      audio_summary_script: matched.audioScript,
      engine: "pan-india-context-engine",
    };
  }

  const snippet =
    params.transcript.trim() ||
    params.screenshotText.trim() ||
    "No clear message text was provided.";

  return {
    detected_language: "Multilingual / Indian English",
    cultural_nuance:
      "In everyday Indian conversations across campuses and cities, brief phrases often carry unspoken context — tone depends heavily on your prior relationship.",
    pronunciation_guide: null,
    summary: `Based on what you shared (${params.preset} context), the core message is: "${snippet.slice(0, 160)}${snippet.length > 160 ? "..." : ""}".`,
    facts: [
      `Recorded statement/context: "${snippet.slice(0, 180)}${snippet.length > 180 ? "..." : ""}"`,
      params.contextNote.trim()
        ? `Added background note: "${params.contextNote.trim()}"`
        : "No extra prior-history note was attached yet.",
    ],
    possible_interpretations: [
      {
        label: "Literal / straightforward meaning",
        explanation:
          "They may mean exactly what the words say on the surface without hidden subtext.",
        evidence_basis: "Direct wording provided in your narration/chat.",
        uncertainty_note:
          "Tone and prior history can shift how direct words feel.",
      },
      {
        label: "Incomplete or rushed message",
        explanation:
          "In fast chats or mixed-language voice notes, speakers often skip specifics they assume you already know.",
        evidence_basis: "Missing timelines or exact next ownership.",
        uncertainty_note:
          "Not confirmed — asking one short clarifying question will resolve this.",
      },
    ],
    unclear_points: [
      "Exact emotional tone cannot be verified from text alone.",
      "What happened right before this exchange.",
    ],
    suggested_actions: [
      "Separate what they literally said from what you worry it might mean.",
      "Ask one short, neutral clarifying question instead of guessing.",
    ],
    reply_options: [
      {
        tone: "chill",
        tone_label: "Chill / Friendly",
        message: "Hey, just making sure I got this right — did you mean X or Y?",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "Friendly sanity check.",
      },
      {
        tone: "professional",
        tone_label: "Clear & Polite",
        message:
          "Just to clarify before I proceed, could you confirm the exact timeline and expectations?",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "College faculty, teammates, or work.",
      },
      {
        tone: "boundary",
        tone_label: "Firm Boundary",
        message:
          "I want to make sure there's zero confusion — please confirm by evening so I can plan.",
        pronunciation: null,
        meaning_in_english: null,
        tts_lang: "en-IN",
        when_to_use: "When ambiguity blocks your work.",
      },
      {
        tone: "local",
        tone_label: "Warm Bilingual",
        message:
          "Thanks! Ek baar confirm kar dena kab tak final karna hai, main ready hoon.",
        pronunciation: "Ek baar confirm kar de-naa kab tak final karna hai.",
        meaning_in_english: "Just confirm once by when to finalize, I'm ready.",
        tts_lang: "en-IN",
        when_to_use: "Warm bilingual clarification.",
      },
    ],
    needs_clarification: true,
    clarification_question:
      "Which language or city context was this spoken in, and how well do you know the speaker?",
    audio_summary_script:
      "From what you shared, the exact tone isn't clear enough to jump to conclusions. Asking one calm, polite clarifying question is the safest step.",
    engine: "pan-india-context-engine",
  };
}

export function runRegionalFallbackFollowUp(params: {
  question: string;
  transcript: string;
  analysis: AnalysisResult | null;
}): string {
  const q = params.question.toLowerCase();

  if (q.includes("pronounce") || q.includes("say") || q.includes("read")) {
    return [
      `**How to read & pronounce (${params.analysis?.detected_language ?? "Regional phrase"}):**`,
      params.analysis?.pronunciation_guide
        ? `- **Guide:** ${params.analysis.pronunciation_guide}`
        : "- Speak slowly and clearly on the key words; click the **Hear It** button on the 'Reply in Their Language' tab to hear native audio pronunciation.",
      "- Tip: Matching even 2 polite words in someone's native language usually softens tension immediately.",
    ].join("\n");
  }

  if (
    q.includes("their language") ||
    q.includes("local") ||
    q.includes("polite reply")
  ) {
    const localReply = params.analysis?.reply_options.find(
      (r) => r.tone === "local"
    );
    if (localReply) {
      return [
        `**Respectful reply in ${params.analysis?.detected_language}:**`,
        `- **Say / Send:** "${localReply.message}"`,
        localReply.pronunciation
          ? `- **Pronounce:** ${localReply.pronunciation}`
          : "",
        localReply.meaning_in_english
          ? `- **Exact Meaning:** ${localReply.meaning_in_english}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");
    }
  }

  if (q.includes("sarcast") || q.includes("taunt") || q.includes("mazak")) {
    return [
      "**If this was said sarcastically:**",
      "- **What changes:** Surface words sound polite, while underlying emotion may reflect mild frustration or fatigue.",
      "- **What is still uncertain:** Text or single phrases never prove sarcasm without vocal tone or prior friction.",
      '- **Safe next step:** Stay calm and clarify directly without matching sarcasm: *"Just checking — is everything okay or should we adjust the plan?"*',
    ].join("\n");
  }

  if (q.includes("hindi") || q.includes("simple")) {
    return [
      "**Aasan shabdon mein:**",
      `- **Kya kaha gaya:** ${params.analysis?.summary ?? params.transcript}`,
      `- **Regional nuance:** ${params.analysis?.cultural_nuance ?? "Abhi poori tarah confirm nahi hai ki unka mood kya tha."}`,
      "- **Aage kya karein:** Bina overthink kiye ek polite clarifying message bhejkar exact time ya confirmation pooch lo.",
    ].join("\n");
  }

  return [
    "Based on the current conversation context:",
    `- **Detected language:** ${params.analysis?.detected_language ?? "Multilingual"}`,
    `- **Known fact:** ${params.analysis?.facts?.[0] ?? params.transcript}`,
    "- **Still uncertain:** Exact speaker intent cannot be confirmed without their reply.",
    "- **Safe step:** Use one of the polite reply options (or the local-language draft) to ask for a specific time/confirmation.",
  ].join("\n");
}
