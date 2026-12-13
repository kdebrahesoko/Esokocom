/**
 * Client-safe voice settings shared by the widget and the server routes.
 * Keep this module free of secrets and server-only imports.
 */

/** Languages with a reviewed voice reply. Anything else is answered in English. */
export const VOICE_LANGUAGES = ["en", "fr"] as const;
export type ReplyLanguage = (typeof VOICE_LANGUAGES)[number];

export function isReplyLanguage(value: unknown): value is ReplyLanguage {
  return typeof value === "string" && (VOICE_LANGUAGES as readonly string[]).includes(value);
}

/** Whisper reports languages by name. Unknown or unsupported languages fall back to English. */
const WHISPER_LANGUAGE_NAMES: Record<string, ReplyLanguage> = {
  english: "en",
  french: "fr",
};

export function replyLanguageFromDetected(name: unknown): ReplyLanguage {
  if (typeof name !== "string") return "en";
  return WHISPER_LANGUAGE_NAMES[name.trim().toLowerCase()] ?? "en";
}

const FRENCH_SIGNAL =
  /\b(bonjour|bonsoir|merci|comment|pourquoi|quels?|quelles?|est-ce|qu['’]est|où|avec|pour|dans|vous|nous|votre|notre|vos|nos|les|des|une|sont|faites|proposez|prix|agricoles?|agriculteurs?|parler|humain|conseiller)\b|[àâçéèêëîïôùûüœ]/i;

/**
 * Fallback language detection for transcription models (such as gpt-4o-mini-transcribe)
 * that return plain JSON text without a detected-language field.
 */
export function replyLanguageFromText(text: string): ReplyLanguage {
  const matches = text.match(new RegExp(FRENCH_SIGNAL.source, "gi"));
  return matches && matches.length >= 2 ? "fr" : "en";
}

/** Trusted server-side instruction added to the chat request for a voice question. */
export const LANGUAGE_RULES: Record<ReplyLanguage, string> = {
  en: "Reply in English.",
  fr: "Reply in French. Keep the same plain, friendly style.",
};

/** Spoken and shown at the start of voice use. Keep it short and factual. */
export const AI_DISCLOSURE: Record<ReplyLanguage, string> = {
  en: "You are talking to Esoko's AI assistant. Replies may contain mistakes. Please do not share personal information.",
  fr: "Vous parlez à l'assistant IA d'Esoko. Les réponses peuvent contenir des erreurs. Merci de ne pas partager d'informations personnelles.",
};

/** Requests that should show the human handoff options (English and French). */
export const HANDOFF_PATTERN =
  /\b(human|real person|a person|someone real|talk to (a |someone|somebody)|speak to (a |someone|somebody)|representative|humain|vraie personne|quelqu'un de réel|parler à (un|une|quelqu'un)|un conseiller|conseiller)\b/i;

export const MAX_RECORDING_MS = 60_000;
export const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
export const MAX_SPEECH_CHARS = 2000;
