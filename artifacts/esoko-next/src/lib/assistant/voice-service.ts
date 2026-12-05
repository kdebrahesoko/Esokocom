import "server-only";
import { getAssistantClient } from "./provider";
import { replyLanguageFromDetected, type ReplyLanguage } from "./voice-config";

export type Transcription = { text: string; replyLanguage: ReplyLanguage };

/**
 * Speech-to-text. whisper-1 is used because it reports the detected language,
 * which decides whether the reply is spoken in that language or in English.
 * Audio is sent to the provider only; it is not written to disk or the database.
 */
export async function transcribeAudio(file: File, signal: AbortSignal): Promise<Transcription> {
  const result = await getAssistantClient().audio.transcriptions.create({
    file,
    model: "whisper-1",
    response_format: "verbose_json",
  }, { signal });
  const detected = (result as { language?: string }).language;
  return {
    text: (result.text ?? "").trim(),
    replyLanguage: replyLanguageFromDetected(detected),
  };
}

/** Text-to-speech for a reply or a fixed disclosure. Returns MP3 bytes. */
export async function synthesizeSpeech(text: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const response = await getAssistantClient().audio.speech.create({
    model: "tts-1",
    voice: "alloy",
    input: text,
    response_format: "mp3",
  }, { signal });
  return response.arrayBuffer();
}
