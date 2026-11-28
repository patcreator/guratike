export const REDIRECT_KEY = "organizer:post-login-redirect";

/** Only allow internal /organizer/... targets (blocks open redirects). */
export function sanitizeRedirect(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (!/^\/organizer(\/|\?|$)/.test(raw)) return null;
  if (raw.startsWith("//") || raw.includes("\\")) return null;
  if (/^\/organizer\/(login|sign-up|auth-callback)/.test(raw)) return null;
  return raw;
}