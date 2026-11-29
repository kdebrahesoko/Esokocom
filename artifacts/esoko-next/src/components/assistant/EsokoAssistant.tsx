"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { ExternalLink, MessageCircleQuestion, RotateCcw, Send, X } from "lucide-react";
import Link from '@/i18n/Link';
import { NEXT_BASE_PATH } from "@/lib/site-links";
import { WHATSAPP_CHAT_URL } from "@/lib/whatsapp";
import "./assistant.css";

type Role = "user" | "assistant";
type Source = { id: string; title: string; href: string };
type Entry = { id: number; role: Role; content: string; sources?: Source[] };

const ENDPOINT = `${NEXT_BASE_PATH}/assistant/chat/`;
const MAX_TURNS = 12;
const MAX_CHARS = 1500;
const MAX_VISIBLE = 20;
const TIMEOUT_MS = 45_000;

const SUGGESTIONS = [
  "What is Data Collection as a Service?",
  "Which platform tools does Esoko offer?",
  "Is the AI Hub available yet?",
  "How do I apply for a job at Esoko?",
];

function safeHref(href: unknown): string | null {
  if (typeof href !== "string") return null;
  if (href.startsWith(`${NEXT_BASE_PATH}/`) && !href.startsWith("//")) return href;
  if (href.startsWith("https://ecloud.esoko.com/")) return href;
  return null;
}

function cleanSources(raw: unknown): Source[] {
  if (!Array.isArray(raw)) return [];
  const out: Source[] = [];
  for (const s of raw) {
    if (!s || typeof s !== "object") continue;
    const { id, title, href } = s as Record<string, unknown>;
    const safe = safeHref(href);
    if (typeof id === "string" && typeof title === "string" && title.trim() && safe) {
      out.push({ id, title: title.slice(0, 200), href: safe });
    }
    if (out.length >= 6) break;
  }
  return out;
}

/** Last <=12 strictly alternating turns, starting with user, ending with user. */
function buildPayload(history: Entry[], question: string) {
  const all = [...history.map(({ role, content }) => ({ role, content: content.slice(0, MAX_CHARS) })), { role: "user" as Role, content: question }];
  let msgs = all.slice(-MAX_TURNS);
  while (msgs.length && msgs[0].role !== "user") msgs = msgs.slice(1);
  return msgs;
}

export default function EsokoAssistant() {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pendingRef = useRef<string | null>(null);
  const reqIdRef = useRef(0);
  const nextIdRef = useRef(1);

  const titleId = useId();
  const descId = useId();
  const inputId = useId();
  const hintId = useId();

  const cancelPending = useCallback((restore: boolean) => {
    reqIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    const question = pendingRef.current;
    pendingRef.current = null;
    setPending(null);
    if (restore && question) setInput((cur) => (cur.trim() ? cur : question));
  }, []);

  useEffect(() => () => {
    reqIdRef.current += 1;
    abortRef.current?.abort();
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      inputRef.current?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [entries, pending, error, open]);

  const handleClose = () => {
    cancelPending(true);
    dialogRef.current?.close();
    setOpen(false);
    launcherRef.current?.focus();
  };

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || abortRef.current) return;
    if (question.length > MAX_CHARS) {
      setError(`Shorten your question to ${MAX_CHARS} characters or fewer.`);
      return;
    }
    const messages = buildPayload(entries, question);
    const myId = ++reqIdRef.current;
    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, TIMEOUT_MS);

    setError(null);
    pendingRef.current = question;
    setPending(question);
    setInput("");

    let failure: string | null = null;
    let reply = "";
    let sources: Source[] = [];
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
        signal: controller.signal,
        credentials: "same-origin",
      });
      const data: unknown = await res.json().catch(() => null);
      const obj = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
      if (!res.ok) {
        const msg = typeof obj.error === "string" && obj.error.trim() ? obj.error.slice(0, 300) : null;
        failure = res.status === 429
          ? msg ?? "Too many questions in a short time. Wait a minute, then send again."
          : msg ?? "The assistant could not answer just now. Try again.";
      } else if (typeof obj.reply !== "string" || !obj.reply.trim()) {
        failure = "The assistant returned an empty answer. Try rephrasing your question.";
      } else {
        reply = obj.reply;
        sources = cleanSources(obj.sources);
      }
    } catch {
      failure = timedOut
        ? "The answer took too long. Check your connection and try again."
        : controller.signal.aborted
          ? null
          : "Could not reach the assistant. Check your connection and try again.";
      if (!timedOut && controller.signal.aborted) {
        clearTimeout(timer);
        return;
      }
    } finally {
      clearTimeout(timer);
    }

    if (reqIdRef.current !== myId) return; // reset, closed or superseded
    abortRef.current = null;
    pendingRef.current = null;
    setPending(null);
    if (failure) {
      setError(failure);
      setInput((cur) => (cur.trim() ? cur : question));
      return;
    }
    setEntries((prev) => {
      const next = [
        ...prev,
        { id: nextIdRef.current++, role: "user" as Role, content: question },
        { id: nextIdRef.current++, role: "assistant" as Role, content: reply, sources },
      ];
      return next.slice(-MAX_VISIBLE);
    });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      void send(input);
    }
  };

  const clearChat = () => {
    cancelPending(false);
    setEntries([]);
    setError(null);
    setInput("");
    inputRef.current?.focus();
  };

  const isEmpty = entries.length === 0 && !pending;
  const remaining = MAX_CHARS - input.length;

  return (
    <div className="site-chrome esoko-assistant">
      <button
        ref={launcherRef}
        type="button"
        className="ea-launcher"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <MessageCircleQuestion size={20} strokeWidth={2} aria-hidden="true" />
        <span className="ea-launcher-text">Ask Esoko</span>
      </button>

      <dialog
        ref={dialogRef}
        className="ea-dialog"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not(:disabled), textarea:not(:disabled)'
          ));
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
        onClose={handleClose}
        onCancel={(e) => {
          e.preventDefault();
          handleClose();
        }}
      >
        <div className="ea-panel">
          <header className="ea-head">
            <div className="ea-head-text">
              <h2 id={titleId} className="ea-title">Ask about Esoko</h2>
              <p id={descId} className="ea-disclosure">
                AI assistant answering from Esoko website content. It can make mistakes, so check
                important details. Your messages are sent to an AI provider. Do not share personal
                or sensitive information.
              </p>
            </div>
            <button type="button" className="ea-icon-btn" onClick={handleClose} aria-label="Close assistant">
              <X size={20} aria-hidden="true" />
            </button>
          </header>

          <div className="ea-body">
            {isEmpty && (
              <div className="ea-intro">
                <p className="ea-intro-lead">
                  Quick answers about our services, platform tools and careers.
                </p>
                <ul className="ea-suggestions" aria-label="Suggested questions">
                  {SUGGESTIONS.map((s) => (
                    <li key={s}>
                      <button type="button" className="ea-chip" onClick={() => void send(s)}>
                        {s}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ol className="ea-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation">
              {entries.map((m) => (
                <li key={m.id} className={`ea-msg ea-msg-${m.role}`} aria-live={m.role === "user" ? "off" : undefined}>
                  <span className="ea-sr">{m.role === "user" ? "You asked:" : "Assistant:"}</span>
                  <p className="ea-msg-text">{m.content}</p>
                  {m.sources && m.sources.length > 0 && (
                    <div className="ea-sources">
                      <p className="ea-sources-label">Sources</p>
                      <ul>
                        {m.sources.map((s) => {
                          const external = s.href.startsWith("https://");
                          return (
                            <li key={s.id}>
                              {external ? (
                                <a href={s.href} target="_blank" rel="noopener noreferrer">
                                  {s.title}<span className="ea-sr"> (opens in a new tab)</span>
                                </a>
                              ) : (
                                <Link href={s.href.slice(NEXT_BASE_PATH.length)} onClick={handleClose}>
                                  {s.title}
                                </Link>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ol>

            {pending && (
              <div className="ea-msg ea-msg-user ea-msg-pending" aria-hidden="true">
                <p className="ea-msg-text">{pending}</p>
              </div>
            )}

            <div role="status" className="ea-status">
              {pending ? (
                <span className="ea-thinking">
                  <span className="ea-dots" aria-hidden="true"><i /><i /><i /></span>
                  Finding an answer…
                </span>
              ) : null}
            </div>

            {error && (
              <div className="ea-error" role="alert">
                <p>{error}</p>
                <p className="ea-error-hint">Your question is still in the box below.</p>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="ea-form" onSubmit={onSubmit}>
            <label htmlFor={inputId} className="ea-label">Your question</label>
            <textarea
              ref={inputRef}
              id={inputId}
              className="ea-input"
              rows={2}
              value={input}
              maxLength={MAX_CHARS}
              aria-describedby={hintId}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
            />
            <div className="ea-form-row">
              <p id={hintId} className="ea-hint">
                Enter to send, Shift+Enter for a new line.
                {remaining < 200 && <> {remaining} characters left.</>}
              </p>
              <button type="submit" className="ea-send" disabled={!input.trim() || !!pending}>
                <Send size={16} aria-hidden="true" />
                Send
              </button>
            </div>
          </form>

          <footer className="ea-foot">
            <Link href="/#contact" className="ea-foot-link" onClick={handleClose}>Contact us</Link>
            <a href={WHATSAPP_CHAT_URL} className="ea-foot-link" target="_blank" rel="noopener noreferrer">
              Open WhatsApp
              <ExternalLink size={16} aria-hidden="true" />
              <span className="ea-sr"> (opens in a new tab)</span>
            </a>
            <button
              type="button"
              className="ea-foot-link ea-clear"
              onClick={clearChat}
              disabled={entries.length === 0 && !pending && !error && !input}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Clear chat
            </button>
          </footer>
        </div>
      </dialog>
    </div>
  );
}
