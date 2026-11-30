import { randomUUID } from "crypto";
import type { SessionData } from "./types";

const SESSION_TTL_MS = 30 * 60 * 1000; // 30-minute ephemeral retention window

declare global {
  // eslint-disable-next-line no-var
  var __mktSessionStore: Map<string, SessionData> | undefined;
}

function getStore(): Map<string, SessionData> {
  if (!globalThis.__mktSessionStore) {
    globalThis.__mktSessionStore = new Map<string, SessionData>();
  }
  return globalThis.__mktSessionStore;
}

function purgeExpired(): void {
  const store = getStore();
  const now = Date.now();
  for (const [id, session] of store.entries()) {
    if (session.expiresAt <= now) {
      store.delete(id);
    }
  }
}

export function createSession(): SessionData {
  purgeExpired();
  const now = Date.now();
  const session: SessionData = {
    id: randomUUID(),
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
    transcript: "",
    transcriptSource: null,
    inputSpeechLanguage: "en-IN",
    unclearTranscriptTokens: [],
    contextNote: "",
    contextPreset: "general",
    outputLanguage: "auto",
    screenshotBase64: null,
    screenshotMimeType: null,
    extractedScreenshotText: "",
    analysis: null,
    followUps: [],
    helpfulFeedback: null,
  };
  getStore().set(session.id, session);
  return session;
}

export function getSession(id: string): SessionData | null {
  purgeExpired();
  const session = getStore().get(id);
  if (!session) return null;
  return session;
}

export function updateSession(
  id: string,
  updater: (current: SessionData) => SessionData
): SessionData | null {
  const current = getSession(id);
  if (!current) return null;
  const updated = updater({
    ...current,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  getStore().set(id, updated);
  return updated;
}

export function deleteSession(id: string): boolean {
  return getStore().delete(id);
}
