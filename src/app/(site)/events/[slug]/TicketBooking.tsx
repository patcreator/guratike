"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Info, X, ChevronDown, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/format";

type Event = {
  id: string | number;
  title: string;
  slug: string;
  venue: string;
  city: string;
  country: string;
  startsAt: string;
  status: string;
};

type Tier = {
  id: string | number;
  name: string;
  price: number;
  currency?: string;
  description?: string | null;
  isVip?: boolean;
  capacity?: number | null;
  quantityTotal?: number | null;
  quantitySold?: number | null;
  total?: number | null;
  sold?: number | null;
  soldOut?: boolean;
};

type Props = {
  event: Event;
  tiers?: Tier[] | null;
  paymentMethods?: string[];
};

function RwandaFlag({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 640 480"
      className={cn("h-3.5 w-5 shrink-0 rounded-[2px] object-cover", className)}
      aria-hidden
    >
      <path fill="#20603d" d="M0 0h640v480H0z" />
      <path fill="#fad201" d="M0 0h640v360H0z" />
      <path fill="#00a1de" d="M0 0h640v240H0z" />
      <g transform="translate(511 125.4) scale(.66667)">
        <g id="rw-b">
          <path
            id="rw-a"
            fill="#e5be01"
            d="M116.1 0 35.7 4.7l76.4 25.4-78.8-16.3L100.6 58l-72-36.2L82 82.1 21.9 28.6l36.2 72-44.3-67.3L30 112 4.7 35.7 0 116.1-1-1z"
          />
          <use href="#rw-a" width="100%" height="100%" transform="scale(1 -1)" />
        </g>
        <use href="#rw-b" width="100%" height="100%" transform="scale(-1 1)" />
        <circle r="34.3" fill="#e5be01" stroke="#00a1de" strokeWidth="3.4" />
      </g>
    </svg>
  );
}

const METHODS = [
  { id: "mtn", label: "MTN Mobile Money" },
  { id: "airtel", label: "Airtel Money" },
  { id: "card", label: "VISA / Mastercard" },
] as const;
type MethodId = (typeof METHODS)[number]["id"];

const MAX_PER_TIER = 10; // must match the server limit in /api/orders
const MAX_FREE = 4; // must match MAX_FREE_PER_ORDER in /api/orders

function formatRwf(amount: number) {
  if (amount >= 1000) {
    const k = amount / 1000;
    return k % 1 === 0 ? `RWF ${k}K` : `RWF ${k.toFixed(1)}K`;
  }
  return `RWF ${amount.toLocaleString()}`;
}

/** remaining seats (null = unknown / unlimited) and sold-out flag */
function stock(t: Tier) {
  const cap = t.quantityTotal ?? t.total ?? t.capacity ?? null;
  const sold = Number(t.quantitySold ?? t.sold ?? 0);
  const remaining = cap != null ? Math.max(0, cap - sold) : null;
  return { remaining, soldOut: t.soldOut === true || remaining === 0 };
}

const notch =
  "absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border border-[var(--line)] bg-[var(--surface)]";

/**
 * Renders into <body> so `position: fixed` always covers the whole page,
 * no matter what the parent is (sticky column, backdrop-filter, transform, zoom…).
 */
function Overlay({
  children,
  onClose,
  z = 100,
}: {
  children: ReactNode;
  onClose: () => void;
  z?: number;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 flex items-end justify-center sm:items-center"
      style={{ zIndex: z }}
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
        onClick={onClose}
      />
      {children}
    </div>,
    document.body,
  );
}

/** small "more information" modal */
function InfoModal({
  title,
  lines,
  onClose,
}: {
  title: string;
  lines: string[];
  onClose: () => void;
}) {
  return (
    <Overlay onClose={onClose} z={110}>
      <div className="relative w-full max-w-[320px] rounded-t-2xl border border-white/10 bg-[#141210] p-4 shadow-2xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-bold text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 -mt-1 grid h-7 w-7 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
        <ul className="mt-2.5 space-y-2">
          {lines.map((l) => (
            <li key={l} className="flex gap-2 text-[0.82rem] leading-snug text-white/70">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-orange-500" />
              {l}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-lg bg-white/10 py-2 text-sm font-semibold text-white hover:bg-white/15"
        >
          Got it
        </button>
      </div>
    </Overlay>
  );
}

function Stepper({
  q,
  max,
  label,
  onChange,
}: {
  q: number;
  max: number;
  label: string;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        disabled={q === 0}
        onClick={() => onChange(q - 1)}
        aria-label={`Remove one ${label}`}
        className={cn(
          "grid h-8 w-8 place-items-center rounded-full text-lg leading-none",
          q === 0
            ? "cursor-not-allowed bg-[var(--line)]/60 text-[var(--muted)]/50"
            : "bg-[var(--line)] text-[var(--text)] hover:brightness-110",
        )}
      >
        −
      </button>
      <span className="min-w-[1.25rem] text-center text-base font-bold tabular-nums text-[var(--text)]">
        {q}
      </span>
      <button
        type="button"
        disabled={q >= max}
        onClick={() => onChange(q + 1)}
        aria-label={`Add one ${label}`}
        className="grid h-8 w-8 place-items-center rounded-full bg-orange-500 text-lg font-semibold leading-none text-black hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

export function TicketBooking({ event, tiers: tiersProp }: Props) {
  const router = useRouter();
  const tiers = Array.isArray(tiersProp) ? tiersProp : [];

  // A single free ticket type is shown as a simple "how many?" row (no tier choice).
  const singleFreeTier =
    tiers.length === 1 && Number(tiers[0].price) === 0 && !stock(tiers[0]).soldOut ? tiers[0] : null;

  const [qty, setQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(tiers.map((t) => [String(t.id), singleFreeTier && t.id === singleFreeTier.id ? 1 : 0])),
  );
  const [mounted, setMounted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [info, setInfo] = useState<{ title: string; lines: string[] } | null>(null);
  const [payMethod, setPayMethod] = useState<MethodId>("mtn");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [methodOpen, setMethodOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  // Closed events can't be booked. The clock check runs after mount so server and client HTML match.
  const closed =
    event.status === "past" ||
    event.status === "cancelled" ||
    (mounted && new Date(event.startsAt).getTime() <= Date.now());

  const selected = tiers.filter(
    (t) => !stock(t).soldOut && (qty[String(t.id)] ?? 0) > 0,
  );
  const totalQty = selected.reduce((s, t) => s + (qty[String(t.id)] ?? 0), 0);
  const totalAmount = selected.reduce(
    (s, t) => s + (qty[String(t.id)] ?? 0) * Number(t.price),
    0,
  );
  const canContinue = totalQty > 0;

  // Everything selected is free: no payment step at all.
  const isFree = canContinue && totalAmount === 0;
  const isCard = !isFree && payMethod === "card";

  function setTierQty(id: string, next: number, max: number) {
    setQty((prev) => ({ ...prev, [id]: Math.max(0, Math.min(max, next)) }));
  }

  function openModal() {
    if (!canContinue || closed) return;
    setError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    setModalOpen(false);
    setMethodOpen(false);
  }

  /**
   * POST /api/orders. The server prices everything. We only send ticket ids and quantities.
   *  - free         -> order is created and paid instantly, go to /payment/[ref]/[token]
   *  - card         -> redirect to Pesapal
   *  - mtn / airtel -> go to /payment/[ref]/[token], which polls every 2s
   */
  async function handlePay() {
    if (submitting || closed) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          items: selected.map((t) => ({
            ticketTypeId: t.id,
            qty: qty[String(t.id)],
          })),
          name: name.trim() || email.split("@")[0],
          email: email.trim(),
          ...(isFree
            ? {}
            : { phone: isCard ? "" : phone.trim(), paymentMethod: payMethod }),
        }),
      });

      const raw = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(raw);
      } catch {
        // server returned non-JSON (usually a crash page)
      }

      if (!res.ok) {
        console.error("[booking] /api/orders failed", res.status, raw.slice(0, 500));
        setError(
          data?.error ||
            `The server returned an error (${res.status}). Please try again, or contact support if it keeps happening.`,
        );
        setSubmitting(false);
        return;
      }

      // Leave `submitting` true while navigating so the button cannot be clicked twice.
      if (data.payment?.redirectUrl) {
        window.location.href = data.payment.redirectUrl;
      } else {
        router.push(`/payment/${encodeURIComponent(data.order.ref)}/${data.access}`);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  const canPay =
    agreed &&
    email.trim().length > 3 &&
    (isFree || isCard || phone.replace(/\D/g, "").length >= 9) &&
    !submitting;

  const sendInfo = isFree
    ? [
        "This ticket is free. No payment is needed.",
        "Your ticket is sent to the email address you enter.",
        `You can get up to ${MAX_FREE} free tickets per order.`,
        "Questions about tickets? Contact the organizer.",
      ]
    : [
        "Your ticket is sent to the email address you enter.",
        ...(isCard ? [] : ["You will get a PIN prompt on the phone number you enter."]),
        "A small service fee is added at checkout.",
        "Questions about tickets? Contact the organizer.",
      ];

  const field =
    "w-full rounded-lg border border-white/12 bg-white/5 px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:border-orange-500/60";
  const label = "mb-1 block text-xs text-white/55";

  // No ticket card for ended events
  if (closed) {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 text-center text-sm text-[var(--muted)]">
        This event has ended. Tickets are no longer available.
      </div>
    );
  }

  const freeRemaining = singleFreeTier ? stock(singleFreeTier).remaining : null;
  const freeMax = Math.min(MAX_FREE, freeRemaining ?? MAX_FREE);

  return (
    <>
      {/* ───────── ticket card (small) ───────── */}
      <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
          <h2 className="text-base font-extrabold text-[var(--text)]">
            {singleFreeTier ? "Free entry" : "Get tickets"}
          </h2>
          <span className="text-xs text-[var(--muted)]">
            Max {singleFreeTier ? MAX_FREE : MAX_PER_TIER} {singleFreeTier ? "per order" : "per type"}
          </span>
        </div>

        <div className="space-y-2 p-3">
          {tiers.length === 0 && (
            <p className="rounded-xl border border-dashed border-[var(--line)] p-4 text-center text-sm text-[var(--muted)]">
              Tickets aren’t on sale yet.
            </p>
          )}

          {/* Single free ticket type: just ask how many */}
          {singleFreeTier && (
            <div className="flex items-center gap-3 rounded-xl border border-orange-500/70 bg-orange-500/10 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--text)]">Number of tickets</p>
                <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
                  Free
                  {freeRemaining !== null && freeRemaining <= 20 && (
                    <span className="rounded-full bg-red-500/15 px-1.5 py-px text-[0.6rem] font-semibold text-red-500">
                      {freeRemaining} left
                    </span>
                  )}
                </p>
              </div>
              <Stepper
                q={qty[String(singleFreeTier.id)] ?? 0}
                max={freeMax}
                label="ticket"
                onChange={(n) => setTierQty(String(singleFreeTier.id), n, freeMax)}
              />
            </div>
          )}

          {/* Normal tier list (paid events, or several tiers) */}
          {!singleFreeTier &&
            tiers.map((tier) => {
              const id = String(tier.id);
              const q = qty[id] ?? 0;
              const active = q > 0;
              const { remaining, soldOut } = stock(tier);
              const tierFree = Number(tier.price) === 0;
              const max = Math.min(tierFree ? MAX_FREE : MAX_PER_TIER, remaining ?? MAX_PER_TIER);
              const isVip =
                tier.isVip || /vip/i.test(tier.name) || /album|support/i.test(tier.name);

              return (
                <div
                  key={id}
                  className={cn(
                    "relative rounded-xl border transition",
                    soldOut
                      ? "border-[var(--line)]"
                      : active
                        ? "border-orange-500/70 bg-orange-500/10"
                        : "border-[var(--line)] hover:border-orange-500/40",
                  )}
                >
                  <span className={cn(notch, "-left-1.5")} />
                  <span className={cn(notch, "-right-1.5")} />

                  <div className="flex items-center gap-3 px-5 py-2.5">
                    <div className={cn("min-w-0 flex-1", soldOut && "opacity-55")}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold uppercase leading-tight text-[var(--text)]">
                          {tier.name}
                        </span>
                        {isVip && !soldOut && (
                          <span className="rounded-full bg-amber-500/15 px-1.5 py-px text-[0.6rem] font-semibold uppercase tracking-wider text-amber-500">
                            VIP
                          </span>
                        )}
                        {tier.description && (
                          <button
                            type="button"
                            onClick={() =>
                              setInfo({ title: tier.name, lines: [tier.description as string] })
                            }
                            aria-label={`More information about ${tier.name}`}
                            className="text-[var(--muted)] transition hover:text-orange-500"
                          >
                            <Info size={14} />
                          </button>
                        )}
                      </div>
                      <p className="flex items-center gap-2 text-sm tabular-nums text-[var(--muted)]">
                        {tierFree ? "Free" : formatRwf(Number(tier.price))}
                        {!soldOut && remaining !== null && remaining <= 20 && (
                          <span className="rounded-full bg-red-500/15 px-1.5 py-px text-[0.6rem] font-semibold text-red-500">
                            {remaining} left
                          </span>
                        )}
                      </p>
                    </div>

                    {soldOut ? (
                      <span className="-rotate-6 select-none rounded border-2 border-red-500 px-2 py-0.5 text-xs font-black uppercase tracking-wider text-red-500">
                        Sold out
                      </span>
                    ) : (
                      <Stepper q={q} max={max} label={tier.name} onChange={(n) => setTierQty(id, n, max)} />
                    )}
                  </div>
                </div>
              );
            })}

          {singleFreeTier === null && tiers.length === 1 && stock(tiers[0]).soldOut && null}
        </div>

        <div className="border-t border-[var(--line)] p-3">
          <button
            type="button"
            disabled={!canContinue}
            onClick={openModal}
            className={cn(
              "w-full rounded-xl py-3 text-sm font-bold transition",
              canContinue
                ? "bg-orange-500 text-black hover:brightness-110"
                : "cursor-not-allowed bg-[var(--line)]/60 text-[var(--muted)]",
            )}
          >
            {!canContinue
              ? "Select tickets to continue"
              : isFree
                ? `Get free ticket${totalQty > 1 ? "s" : ""} · ${totalQty}`
                : `Continue · ${totalQty} ticket${totalQty > 1 ? "s" : ""} · ${formatRwf(totalAmount)}`}
          </button>
        </div>
      </div>

      {/* ───────── checkout modal (full page, rendered in <body>) ───────── */}
      {mounted && modalOpen && (
        <Overlay onClose={closeModal}>
          <div className="relative z-10 flex max-h-[min(90vh,560px)] w-full max-w-[380px] flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#141210] shadow-2xl sm:rounded-2xl">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white">
                  {isFree ? "Get your free ticket" : "Reserve ticket"}
                  {totalQty > 1 ? "s" : ""}
                </h2>
                <p className="truncate text-xs text-white/50">
                  {totalQty} × {event.title}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Close"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
              <div className="space-y-4">
                {/* Payment method: paid orders only */}
                {!isFree && (
                  <div>
                    <label className={label}>Pay with</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setMethodOpen((o) => !o)}
                        className="flex w-full items-center gap-2.5 rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-left"
                      >
                        <PaymentIcon method={payMethod} />
                        <span className="flex-1 text-sm text-white">
                          {METHODS.find((m) => m.id === payMethod)?.label}
                        </span>
                        <ChevronDown
                          size={16}
                          className={cn("text-white/50 transition-transform", methodOpen && "rotate-180")}
                        />
                      </button>

                      {methodOpen && (
                        <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-lg border border-white/12 bg-[#1c1917] shadow-xl">
                          {METHODS.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                setPayMethod(m.id);
                                setMethodOpen(false);
                              }}
                              className={cn(
                                "flex w-full items-center gap-2.5 px-3 py-2 text-left",
                                m.id === payMethod
                                  ? "bg-orange-500/15 text-white"
                                  : "text-white/85 hover:bg-white/5",
                              )}
                            >
                              <PaymentIcon method={m.id} />
                              <span className="flex-1 text-sm">{m.label}</span>
                              {m.id === payMethod && <Check size={16} className="text-orange-500" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-white/55">Send to</span>
                    <button
                      type="button"
                      onClick={() => setInfo({ title: "What happens next", lines: sendInfo })}
                      className="inline-flex items-center gap-1 text-xs text-white/50 transition hover:text-orange-400"
                    >
                      <Info size={13} /> More info
                    </button>
                  </div>

                  <div>
                    <label className={label}>Full name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className={field}
                    />
                  </div>

                  <div>
                    <label className={label}>Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@mail.com"
                      className={field}
                    />
                  </div>

                  {!isFree && !isCard && (
                    <div>
                      <label className={label}>Phone number</label>
                      <div className="flex overflow-hidden rounded-lg border border-white/12 bg-white/5 focus-within:border-orange-500/60">
                        <span className="flex items-center gap-1.5 border-r border-white/10 px-2.5 text-sm text-white/80">
                          <RwandaFlag />
                          +250
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 9))}
                          placeholder="7XX XXX XXX"
                          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <label className="flex cursor-pointer items-start gap-2.5">
                  <span
                    className={cn(
                      "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border",
                      agreed ? "border-orange-500 bg-orange-500 text-black" : "border-white/25",
                    )}
                  >
                    {agreed && <Check size={11} strokeWidth={3} />}
                  </span>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                  />
                  <span className="text-xs leading-snug text-white/65">
                    I agree to the{" "}
                    <a href="/terms" className="text-orange-400 hover:underline">
                      terms
                    </a>{" "}
                    and{" "}
                    <a href="/privacy" className="text-orange-400 hover:underline">
                      privacy
                    </a>{" "}
                    policies.
                  </span>
                </label>

                {error && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {error}
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0 border-t border-white/10 p-3">
              <button
                type="button"
                disabled={!canPay}
                onClick={handlePay}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition",
                  canPay
                    ? "bg-orange-500 text-black hover:brightness-110"
                    : "cursor-not-allowed bg-white/10 text-white/40",
                )}
              >
                {submitting && <Loader2 size={16} className="animate-spin" />}
                {submitting
                  ? isFree
                    ? "Creating your ticket…"
                    : isCard
                      ? "Redirecting to secure payment…"
                      : "Sending payment request…"
                  : isFree
                    ? `Get free ticket${totalQty > 1 ? "s" : ""}`
                    : `Pay ${totalAmount.toLocaleString()} RWF`}
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {mounted && info && (
        <InfoModal title={info.title} lines={info.lines} onClose={() => setInfo(null)} />
      )}
    </>
  );
}

function PaymentIcon({ method }: { method: string }) {
  if (method === "mtn") {
    return (
      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#FFCC00] text-[0.6rem] font-bold text-black">
        MTN
      </span>
    );
  }
  if (method === "airtel") {
    return (
      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#ED1C24] text-[0.5rem] font-bold uppercase text-white">
        airtel
      </span>
    );
  }
  return (
    <span className="grid h-7 w-7 place-items-center rounded-md bg-[#1A1F71] text-[0.55rem] font-bold text-white">
      VISA
    </span>
  );
}

export default TicketBooking;