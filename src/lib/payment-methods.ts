export type MethodKind = "mtn" | "airtel" | "card" | "pos" | "cash" | "sinc" | "other";

const word = (s: string, w: string) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(s);

/** Guesses the provider from whatever text the checkout stored in orders.paymentMethod. */
export function methodMeta(raw: string | null | undefined): { kind: MethodKind; label: string } {
  const v = (raw ?? "").trim();
  if (!v) return { kind: "other", label: "" };
  const s = v.toLowerCase();
  const suffix = word(s, "(ug|uganda)") ? " Uganda" : word(s, "(rw|rwanda)") ? " Rwanda" : "";

  if (s.includes("mtn") || s.includes("momo")) return { kind: "mtn", label: `MTN Money${suffix}` };
  if (s.includes("airtel")) return { kind: "airtel", label: `Airtel Money${suffix}` };
  if (s.includes("cash")) return { kind: "cash", label: "Cash" };
  if (s.includes("visa") || s.includes("master") || s.includes("card")) {
    return { kind: "card", label: "VISA or MASTER Card" };
  }
  if (word(s, "pos")) return { kind: "pos", label: "POS" };
  if (s.includes("sinc")) return { kind: "sinc", label: "Sinc" };
  return { kind: "other", label: v.replace(/[_-]+/g, " ") };
}