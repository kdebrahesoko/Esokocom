import "server-only";
import { getAssistantClient } from "./provider";
import { replyLanguageFromDetected, replyLanguageFromText, type ReplyLanguage } from "./voice-config";

export type Transcription = { text: string; replyLanguage: ReplyLanguage };

/**
 * Speech-to-text using gpt-4o-mini-transcribe (supported by both Replit AI
 * Integrations and OpenAI direct). Audio is sent to the provider only; it is
 * not written to disk or the database.
 */
export async function transcribeAudio(file: File, signal: AbortSignal): Promise<Transcription> {
  const result = await getAssistantClient().audio.transcriptions.create({
    file,
    model: process.env.ESOKO_ASSISTANT_TRANSCRIBE_MODEL?.trim() || "gpt-4o-mini-transcribe",
    response_format: "json",
  }, { signal });
  const text = (result.text ?? "").trim();
  const detected = (result as { language?: string }).language;
  const replyLanguage = detected
    ? replyLanguageFromDetected(detected)
    : replyLanguageFromText(text);
  return { text, replyLanguage };
}

/**
 * Text-to-speech via gpt-audio-mini chat completions (supported by both Replit
 * AI Integrations and OpenAI direct, unlike POST /audio/speech). Returns MP3 bytes.
 */
export async function synthesizeSpeech(text: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const response = await getAssistantClient().chat.completions.create({
    model: process.env.ESOKO_ASSISTANT_TTS_MODEL?.trim() || "gpt-audio-mini",
    modalities: ["text", "audio"],
    audio: { voice: "alloy", format: "mp3" },
    messages: [
      {
        role: "system",
        content: "You are a text-to-speech engine. Read ONLY the text inside <speak>...</speak> aloud word-for-word in its original language. Never answer questions, never add commentary, and never paraphrase.",
      },
      { role: "user", content: `<speak>${text}</speak>` },
    ],
  }, { signal });
  const audioData = response.choices[0]?.message?.audio?.data;
  if (!audioData) throw new Error("Empty speech audio response");
  const bytes = Buffer.from(audioData, "base64");
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}
