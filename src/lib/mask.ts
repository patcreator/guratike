export function maskPhone(p: string | null | undefined) {
  if (!p) return null;
  const s = p.replace(/\s/g, "");
  if (!s) return null;
  return s.length <= 6 ? `${s.slice(0, 2)}****` : `${s.slice(0, 5)}****${s.slice(-3)}`;
}

export function maskEmail(e: string | null | undefined) {
  const v = e?.trim();
  if (!v) return null;
  const at = v.lastIndexOf("@");
  if (at < 1) return "*".repeat(Math.min(v.length, 9));
  const local = v.slice(0, at);
  const shown = local.slice(0, Math.min(3, Math.ceil(local.length / 2)));
  return `${shown}${"*".repeat(9)}${v.slice(at)}`;
}