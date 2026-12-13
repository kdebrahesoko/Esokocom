// Relative .ts imports, not "@/": the Node test runner cannot resolve tsconfig paths.
import { NEXT_BASE_PATH } from "../../lib/site-links.ts";
import { MAX_RECORDING_MS } from "../../lib/assistant/voice-config.ts";

export const TRANSCRIBE_ENDPOINT = `${NEXT_BASE_PATH}/assistant/transcribe/`;
export const SPEAK_ENDPOINT = `${NEXT_BASE_PATH}/assistant/speak/`;

const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

export function voiceInputSupported(): boolean {
  return typeof window !== "undefined" && typeof MediaRecorder !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia;
}

function extensionFor(type: string): string {
  if (type.startsWith("audio/mp4")) return "mp4";
  if (type.startsWith("audio/ogg")) return "ogg";
  return "webm";
}

export type Recording = {
  /** Stops recording and resolves with the captured audio. */
  stop: () => Promise<{ blob: Blob; filename: string }>;
  /** Discards the recording and releases the microphone. */
  cancel: () => void;
};

/**
 * Starts microphone capture. Call only from a visitor's click. The recording
 * stops automatically after MAX_RECORDING_MS through `onMaxDuration`.
 */
export async function startRecording(onMaxDuration: () => void): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = MIME_CANDIDATES.find(type => MediaRecorder.isTypeSupported(type));
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = event => { if (event.data.size > 0) chunks.push(event.data); };

  const finished = new Promise<{ blob: Blob; filename: string }>((resolve, reject) => {
    recorder.onstop = () => {
      const type = recorder.mimeType || mimeType || "audio/webm";
      resolve({ blob: new Blob(chunks, { type }), filename: `question.${extensionFor(type)}` });
    };
    recorder.onerror = () => reject(new Error("Recording failed"));
  });
  finished.catch(() => {}); // Only observed when stop() is awaited.

  let timer: ReturnType<typeof setTimeout> | undefined;
  const release = () => {
    clearTimeout(timer);
    stream.getTracks().forEach(track => track.stop());
  };

  recorder.start();
  timer = setTimeout(onMaxDuration, MAX_RECORDING_MS);

  return {
    stop: async () => {
      if (recorder.state !== "inactive") recorder.stop();
      try {
        return await finished;
      } finally {
        release();
      }
    },
    cancel: () => {
      recorder.onstop = null;
      if (recorder.state !== "inactive") recorder.stop();
      release();
    },
  };
}

/**
 * Plays spoken replies one at a time. Playback and in-flight requests are
 * cancelled on stop, when the dialog closes, or when the chat is cleared.
 * Audio is held only in memory as a blob URL and revoked after playback.
 */
export function createSpeechPlayer() {
  let controller: AbortController | null = null;
  let audio: HTMLAudioElement | null = null;
  let source: AudioBufferSourceNode | null = null;
  let context: AudioContext | null = null;
  let url: string | null = null;

  const getAudioContext = () => {
    if (typeof window === "undefined" || typeof window.AudioContext !== "function") return null;
    context ??= new window.AudioContext();
    return context;
  };

  const release = () => {
    if (source) {
      source.onended = null;
      try { source.stop(); } catch {}
      source.disconnect();
      source = null;
    }
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    if (url) URL.revokeObjectURL(url);
    audio = null;
    url = null;
  };

  return {
    /**
     * Call directly from a visitor gesture to allow later audio playback after
     * the speech request has completed.
     */
    async unlock(): Promise<void> {
      const audioContext = getAudioContext();
      if (audioContext?.state === "suspended") await audioContext.resume();
    },
    /** Speaks `text`. Throws if the service is unavailable or playback is blocked. */
    async speak(text: string): Promise<void> {
      release();
      controller?.abort();
      const current = new AbortController();
      controller = current;
      const response = await fetch(SPEAK_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: current.signal,
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error("Speech unavailable");
      const blob = await response.blob();
      if (current.signal.aborted) return;

      const audioContext = getAudioContext();
      if (audioContext) {
        try {
          if (audioContext.state === "suspended") await audioContext.resume();
          const buffer = await audioContext.decodeAudioData(await blob.arrayBuffer());
          if (current.signal.aborted) return;
          const nextSource = audioContext.createBufferSource();
          nextSource.buffer = buffer;
          nextSource.connect(audioContext.destination);
          nextSource.onended = () => {
            if (source === nextSource) source = null;
            nextSource.disconnect();
          };
          source = nextSource;
          nextSource.start();
          return;
        } catch (error) {
          if (current.signal.aborted) throw error;
          // Older browsers can still use the HTML audio playback path below.
        }
      }

      url = URL.createObjectURL(blob);
      audio = new Audio(url);
      audio.onended = release;
      await audio.play();
    },
    stop(): void {
      controller?.abort();
      controller = null;
      release();
    },
  };
}
