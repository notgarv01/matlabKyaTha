export type ContextPreset =
  | "general"
  | "college"
  | "corporate"
  | "dating"
  | "roommate";

export type InputSpeechLanguage =
  | "en-IN"
  | "hi-IN"
  | "ta-IN"
  | "mr-IN"
  | "kn-IN"
  | "te-IN"
  | "bn-IN"
  | "gu-IN"
  | "ml-IN"
  | "pa-IN";

export type OutputLanguage =
  | "auto"
  | "english"
  | "hinglish"
  | "hindi"
  | "marathi"
  | "tamil"
  | "telugu"
  | "kannada"
  | "bengali";

export type ReplyTone = "chill" | "professional" | "boundary" | "local";

export type TranscriptSource =
  | "wispr-flow"
  | "gemini-audio"
  | "browser-speech"
  | "manual"
  | "sample";

export type AnalysisEngine = "gemini" | "openai" | "pan-india-context-engine";

export interface PossibleInterpretation {
  label: string;
  explanation: string;
  evidence_basis: string;
  uncertainty_note: string;
}

export interface ReplyOption {
  tone: ReplyTone;
  tone_label: string;
  message: string;
  pronunciation?: string | null;
  meaning_in_english?: string | null;
  tts_lang?: string | null;
  when_to_use: string;
}

export interface AnalysisResult {
  detected_language: string;
  cultural_nuance: string;
  pronunciation_guide: string | null;
  summary: string;
  facts: string[];
  possible_interpretations: PossibleInterpretation[];
  unclear_points: string[];
  suggested_actions: string[];
  reply_options: ReplyOption[];
  needs_clarification: boolean;
  clarification_question: string | null;
  audio_summary_script: string;
  engine: AnalysisEngine;
}

export interface FollowUpTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

export interface SessionData {
  id: string;
  createdAt: number;
  expiresAt: number;
  transcript: string;
  transcriptSource: TranscriptSource | null;
  contextNote: string;
  contextPreset: ContextPreset;
  outputLanguage: OutputLanguage;
  screenshotBase64: string | null;
  screenshotMimeType: string | null;
  extractedScreenshotText: string;
  analysis: AnalysisResult | null;
  followUps: FollowUpTurn[];
  helpfulFeedback: "up" | "down" | null;
}

export interface SampleScenario {
  id: string;
  languageTag: string;
  title: string;
  preset: ContextPreset;
  inputSpeechLanguage: InputSpeechLanguage;
  transcript: string;
  contextNote: string;
  sampleChatText: string;
  pronunciationHint: string;
}

export interface ProviderCapabilities {
  wisprFlowConfigured: boolean;
  geminiConfigured: boolean;
  openaiConfigured: boolean;
}
