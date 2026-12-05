/**
 * Browser origins allowed to call the assistant routes. Shared by chat and voice.
 * Values come from the platform environment, never from the request.
 */
export const assistantAllowedOrigins: string[] = [
  process.env.ESOKO_PUBLIC_SITE_URL,
  process.env.NODE_ENV === "development" && process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}` : undefined,
].flatMap(value => {
  if (!value) return [];
  try { return [new URL(value).origin]; } catch { return []; }
});
