import type { InputSpeechLanguage } from "./types";

export interface BrowserSpeechResultItem {
  isFinal: boolean;
  [index: number]: { transcript: string };
}

export interface BrowserSpeechEvent {
  resultIndex: number;
  results: ArrayLike<BrowserSpeechResultItem>;
}

export interface BrowserSpeechInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: BrowserSpeechEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createBrowserSpeechRecognition(
  lang: InputSpeechLanguage = "en-IN",
  options: { continuous?: boolean; interimResults?: boolean } = {}
): BrowserSpeechInstance | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechInstance;
    webkitSpeechRecognition?: new () => BrowserSpeechInstance;
  };
  const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!SpeechCtor) return null;

  try {
    const rec = new SpeechCtor();
    rec.lang = lang;
    rec.continuous = options.continuous ?? false;
    rec.interimResults = options.interimResults ?? false;
    return rec;
  } catch {
    return null;
  }
}
