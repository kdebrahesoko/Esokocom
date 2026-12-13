import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startRecording, createSpeechPlayer, voiceInputSupported } from "../src/components/assistant/voice-client.ts";

/* ── Browser doubles ─────────────────────────────────────────────────── */

let tracks;
let recorders;

class FakeRecorder {
  constructor(stream, options) {
    this.stream = stream;
    this.mimeType = options?.mimeType || "";
    this.state = "inactive";
    this.onstop = null;
    this.onerror = null;
    this.ondataavailable = null;
    recorders.push(this);
  }
  static isTypeSupported(type) { return type === "audio/webm;codecs=opus" || type === "audio/webm"; }
  start() { this.state = "recording"; }
  stop() {
    if (this.state === "inactive") return;
    this.state = "inactive";
    queueMicrotask(() => {
      this.ondataavailable?.({ data: new Blob([new Uint8Array(10)], { type: "audio/webm" }) });
      this.onstop?.();
    });
  }
}

function fakeStream() {
  // One persistent track object, so a test can check whether it was stopped.
  const track = { stopped: false, stop() { this.stopped = true; } };
  const stream = { getTracks: () => [track] };
  tracks.push(track);
  return stream;
}

function installBrowser({ allowMic = true } = {}) {
  tracks = [];
  recorders = [];
  Object.defineProperty(globalThis, "MediaRecorder", { value: FakeRecorder, configurable: true, writable: true });
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      mediaDevices: {
        getUserMedia: async () => {
          if (!allowMic) throw new Error("NotAllowedError");
          return fakeStream();
        },
      },
    },
  });
}

beforeEach(() => installBrowser());

/* ── Recording ───────────────────────────────────────────────────────── */

test("stop returns the recorded audio with a filename matching its type, and releases the microphone", async () => {
  const recording = await startRecording(() => {});
  const { blob, filename } = await recording.stop();
  // The recorder may report codec parameters; the server strips them before checking the type.
  assert.match(blob.type, /^audio\/webm/);
  assert.equal(filename, "question.webm");
  assert.equal(tracks[0].stopped, true);
});

test("cancel releases the microphone without resolving a recording", async () => {
  const recording = await startRecording(() => {});
  recording.cancel();
  assert.equal(recorders[0].state, "inactive");
  assert.equal(tracks[0].stopped, true);
});

test("a denied microphone permission rejects without opening a recorder", async () => {
  installBrowser({ allowMic: false });
  await assert.rejects(startRecording(() => {}));
  assert.equal(recorders.length, 0);
});

test("recording stops after one minute through the max-duration callback", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let fired = 0;
  const recording = await startRecording(() => { fired += 1; });
  t.mock.timers.tick(59_999);
  assert.equal(fired, 0);
  t.mock.timers.tick(1);
  assert.equal(fired, 1);
  recording.cancel();
});

test("stop clears the max-duration timer so it cannot fire later", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let fired = 0;
  const recording = await startRecording(() => { fired += 1; });
  await recording.stop();
  t.mock.timers.tick(120_000);
  assert.equal(fired, 0);
});

test("voice input is reported unsupported without a media recorder", () => {
  globalThis.window = {};
  assert.equal(voiceInputSupported(), true);
  delete globalThis.window;
  assert.equal(voiceInputSupported(), false);
});

/* ── Speech playback ─────────────────────────────────────────────────── */

let plays;
let released;
let createdUrls;
function installAudio() {
  plays = 0;
  released = 0;
  createdUrls = [];
  globalThis.Audio = class {
    constructor(src) { this.src = src; this.onended = null; }
    async play() { plays += 1; }
    pause() {}
    removeAttribute() { released += 1; }
    load() {}
  };
  globalThis.URL.createObjectURL = () => { const url = `blob:fake/${createdUrls.length}`; createdUrls.push(url); return url; };
  globalThis.URL.revokeObjectURL = () => {};
}

test("speak fetches MP3 for the text, plays it, and sends no credentials beyond same-origin", async () => {
  installAudio();
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(new Uint8Array([1, 2, 3]), { status: 200, headers: { "content-type": "audio/mpeg" } });
  };
  await createSpeechPlayer().speak("Hello");
  assert.equal(plays, 1);
  assert.match(calls[0].url, /\/assistant\/speak\/$/);
  assert.equal(calls[0].init.credentials, "same-origin");
  assert.equal(JSON.parse(calls[0].init.body).text, "Hello");
});

test("unlock resumes browser audio before a fetched reply is played", async () => {
  installAudio();
  let resumes = 0;
  let starts = 0;
  class FakeAudioContext {
    state = "suspended";
    destination = {};
    async resume() { resumes += 1; this.state = "running"; }
    async decodeAudioData() { return {}; }
    createBufferSource() {
      return {
        buffer: null,
        onended: null,
        connect() {},
        disconnect() {},
        start() { starts += 1; },
        stop() {},
      };
    }
  }
  globalThis.window = { AudioContext: FakeAudioContext };
  globalThis.fetch = async () => new Response(new Uint8Array([1, 2, 3]), {
    status: 200,
    headers: { "content-type": "audio/mpeg" },
  });
  try {
    const player = createSpeechPlayer();
    await player.unlock();
    await player.speak("Hello");
    assert.equal(resumes, 1);
    assert.equal(starts, 1);
    assert.equal(plays, 0);
    player.stop();
  } finally {
    delete globalThis.window;
  }
});

test("speak throws when the service fails, so the caller can show a fallback", async () => {
  installAudio();
  globalThis.fetch = async () => new Response("{}", { status: 503 });
  await assert.rejects(createSpeechPlayer().speak("Hello"), /Speech unavailable/);
  assert.equal(plays, 0);
});

test("stop cancels an in-flight speech request so a late reply is never played", async () => {
  installAudio();
  let resolveFetch;
  globalThis.fetch = (_url, init) => new Promise((resolve, reject) => {
    resolveFetch = () => resolve(new Response(new Uint8Array([1]), { status: 200 }));
    init.signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
  });
  const player = createSpeechPlayer();
  const pending = player.speak("Hello");
  player.stop();
  await assert.rejects(pending, (err) => err.name === "AbortError");
  resolveFetch?.();
  assert.equal(plays, 0);
});
