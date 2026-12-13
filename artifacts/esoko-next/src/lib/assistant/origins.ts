/**
 * Browser origins allowed to call the assistant routes. Shared by chat and voice.
 * Values come from the platform environment, never from the request.
 */
function expandWwwCounterpart(origin: string): string[] {
  try {
    const url = new URL(origin);
    if (url.hostname === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(url.hostname)) {
      return [url.origin];
    }
    const altHost = url.hostname.startsWith("www.")
      ? url.hostname.slice(4)
      : `www.${url.hostname}`;
    const alt = new URL(url.origin);
    alt.hostname = altHost;
    return [url.origin, alt.origin];
  } catch {
    return [];
  }
}

const rawCandidates: (string | undefined)[] = [
  process.env.ESOKO_PUBLIC_SITE_URL,
  ...(process.env.ESOKO_ASSISTANT_ALLOWED_ORIGINS?.split(",").map(s => s.trim()) ?? []),
  ...(process.env.REPLIT_DOMAINS?.split(",").map(d => (d.trim() ? `https://${d.trim()}` : undefined)) ?? []),
  process.env.NODE_ENV === "development" && process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}` : undefined,
];

export const assistantAllowedOrigins: string[] = Array.from(
  new Set(rawCandidates.flatMap(value => (value ? expandWwwCounterpart(value) : [])))
);
