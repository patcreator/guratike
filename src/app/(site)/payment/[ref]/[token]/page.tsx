"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Download, Loader2, RefreshCw, XCircle } from "lucide-react";
import { formatRWF } from "@/lib/format";

type StatusData = {
  status: "paid" | "failed" | "pending";
  failureMessage?: string | null;
  order: { ref: string; type: string; total: string; currency: string; email: string; method: string | null; methodLabel: string };
  event?: { title: string; startsAt: string; venue: string; city: string } | null;
  tickets: { code: string; tier: string; status: string; qrUrl: string }[];
  pdfUrl?: string | null;
};

const POLL_MS = 2000;
const MAX_POLLS = 90; // 3 minutes, then offer a manual re-check

/* Each state gets its own colour. The colour is used as a soft, transparent
   gradient behind the page and as a tint on the panel itself. */
const TONES = {
  paid: {
    glow: "from-primary/35 via-primary/10 to-transparent",
    panel: "bg-gradient-to-br from-primary/15 via-primary/5 to-transparent border-primary/25",
    side: "bg-primary/10",
    accent: "text-primary",
  },
  failed: {
    glow: "from-red-500/30 via-red-500/10 to-transparent",
    panel: "bg-gradient-to-br from-red-500/15 via-red-500/5 to-transparent border-red-500/25",
    side: "bg-red-500/10",
    accent: "text-red-400",
  },
  pending: {
    glow: "from-amber-500/30 via-amber-500/10 to-transparent",
    panel: "bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-transparent border-amber-500/25",
    side: "bg-amber-500/10",
    accent: "text-amber-400",
  },
} as const;

type Tone = keyof typeof TONES;

/* Page frame: transparent colour glow at the top, then a two-column panel [1 | 2]. */
function Shell({ tone, left, children }: { tone: Tone; left: ReactNode; children: ReactNode }) {
  const t = TONES[tone];
  return (
    <div className="relative m-0 h-[100dvh] overflow-hidden p-0">
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${t.glow} [mask-image:linear-gradient(to_bottom,black,transparent)]`}
      />
      <section className="relative m-0 mx-auto box-border flex h-full max-w-4xl items-center p-3">
        <div className={`grid max-h-full w-full grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] overflow-hidden rounded-2xl border backdrop-blur-md ${t.panel}`}>
          <div className={`flex min-w-0 flex-col items-center justify-center gap-1.5 p-3 md:gap-3 md:p-6 ${t.side}`}>{left}</div>
          <div className="min-w-0 p-3 text-[0.75rem] leading-snug md:p-6 md:text-[0.85rem]">{children}</div>
        </div>
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/10 py-1 last:border-0 md:py-1.5">
      <dt className="shrink-0 text-[0.68rem] text-muted md:text-[0.75rem]">{label}</dt>
      <dd className="min-w-0 break-words text-right text-[0.72rem] md:text-[0.82rem]">{value}</dd>
    </div>
  );
}

export default function PaymentStatusPage() {
  const { ref, token } = useParams<{ ref: string; token: string }>();
  const [data, setData] = useState<StatusData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [round, setRound] = useState(0);
  const [active, setActive] = useState(0);
  const polls = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    polls.current = 0;
    setTimedOut(false);

    const tick = async () => {
      try {
        const res = await fetch(
          `/api/payments/status?ref=${encodeURIComponent(ref)}&t=${encodeURIComponent(token)}`,
          { cache: "no-store" }
        );
        if (res.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const json = (await res.json()) as StatusData;
        if (cancelled) return;
        setData(json);
        if (json.status !== "pending") return; // paid or failed: stop polling
      } catch {
        // network blip: retry on the next tick
      }
      polls.current += 1;
      if (polls.current >= MAX_POLLS) {
        if (!cancelled) setTimedOut(true);
        return;
      }
      timer = setTimeout(tick, POLL_MS);
    };

    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [ref, token, round]);

  // Clear the store cart only once the payment really succeeded.
  useEffect(() => {
    if (data?.status === "paid" && data.order.type === "product") {
      localStorage.removeItem("sinza-cart");
    }
  }, [data?.status, data?.order.type]);

  // Warn before closing the tab while waiting.
  const waiting = data?.status === "pending" && !timedOut;
  useEffect(() => {
    if (!waiting) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [waiting]);

  /* ---------------- NOT FOUND ---------------- */
  if (notFound) {
    return (
      <Shell tone="failed" left={<XCircle className="text-red-400" size={36} strokeWidth={1.25} />}>
        <h1 className="font-display text-[1.05rem] leading-tight md:text-[1.5rem]">We could not find this booking.</h1>
        <p className="mt-1.5 text-muted">Check the link from your email, or contact us with your booking reference.</p>
        <Link href="/" className="btn btn-ghost mt-3 !px-3 !py-1.5 !text-[0.72rem]">Back home</Link>
      </Shell>
    );
  }

  /* ---------------- LOADING ---------------- */
  if (!data) {
    return (
      <Shell tone="pending" left={<Loader2 className="animate-spin text-amber-400" size={36} strokeWidth={1.25} />}>
        <h1 className="font-display text-[1.05rem] leading-tight md:text-[1.5rem]">Checking your payment…</h1>
        <p className="mt-1.5 text-muted">This only takes a moment.</p>
      </Shell>
    );
  }

  const isMobileMoney = data.order.method === "mtn" || data.order.method === "airtel";
  const total = formatRWF(Number(data.order.total), data.order.currency);

  /* ---------------- PAID ---------------- */
  if (data.status === "paid") {
    const current = data.tickets[Math.min(active, data.tickets.length - 1)];

    return (
      <Shell
        tone="paid"
        left={
          current ? (
            <>
              <p className="text-[0.7rem] text-muted">{current.tier}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.qrUrl}
                alt={`QR code ${current.code}`}
                className="aspect-square w-full max-w-[min(13rem,32dvh)] rounded-xl bg-white p-1.5 md:p-2.5"
              />
              <p className="tnum font-display text-[0.8rem] tracking-wide text-primary md:text-[1rem]">{current.code}</p>
              <p className="hidden max-w-[14rem] text-center text-[0.7rem] text-muted md:block">Show this code at the entrance. One scan only.</p>

              {data.tickets.length > 1 && (
                <div className="mt-1 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Tickets">
                  {data.tickets.map((t, i) => (
                    <button
                      key={t.code}
                      role="tab"
                      aria-selected={i === active}
                      aria-label={`Ticket ${i + 1}`}
                      onClick={() => setActive(i)}
                      className={`h-6 w-6 rounded-full text-[0.7rem] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                        i === active ? "bg-primary text-white" : "bg-white/10 text-muted hover:bg-white/20"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <CheckCircle2 className="text-primary" size={36} strokeWidth={1.25} />
          )
        }
      >
        <div className="flex items-center gap-2 text-primary">
          <CheckCircle2 size={14} />
          <span className="text-[0.75rem]">Paid</span>
        </div>
        <h1 className="mt-1 font-display text-[1.05rem] leading-tight md:text-[1.5rem]">Payment confirmed.</h1>
        <p className="mt-1 text-muted">A confirmation was sent to {data.order.email}.</p>

        <dl className="mt-2 md:mt-3">
          {data.event && (
            <>
              <Row label="Event" value={<strong>{data.event.title}</strong>} />
              <Row
                label="Date"
                value={new Date(data.event.startsAt).toLocaleString("en-GB", {
                  dateStyle: "full",
                  timeStyle: "short",
                  timeZone: "Africa/Kigali",
                })}
              />
              <Row label="Venue" value={`${data.event.venue}, ${data.event.city}`} />
            </>
          )}
          <Row label="Booking" value={<span className="tnum">{data.order.ref}</span>} />
          <Row label="Total" value={total} />
          <Row label="Paid with" value={data.order.methodLabel} />
        </dl>

        <div className="mt-3 flex flex-wrap gap-1.5 md:mt-4 [&_.btn]:!px-3 [&_.btn]:!py-1.5 [&_.btn]:!text-[0.72rem]">
          {data.pdfUrl && (
            <a href={data.pdfUrl} className="btn btn-primary inline-flex items-center gap-2">
              <Download size={12} /> Download tickets (PDF)
            </a>
          )}
          <Link href={data.order.type === "product" ? "/store" : "/events"} className="btn btn-ghost">
            {data.order.type === "product" ? "Continue shopping" : "More events"}
          </Link>
          <Link href="/" className="btn btn-ghost">Back home</Link>
        </div>
      </Shell>
    );
  }

  /* ---------------- FAILED ---------------- */
  if (data.status === "failed") {
    return (
      <Shell tone="failed" left={<XCircle className="text-red-400" size={36} strokeWidth={1.25} />}>
        <h1 className="font-display text-[1.05rem] leading-tight md:text-[1.5rem]">Payment not completed.</h1>
        <p className="mt-1.5">
          {data.failureMessage || "The payment failed. You were not charged. Please try again."}
        </p>

        <dl className="mt-2 md:mt-3">
          <Row label="Booking" value={<span className="tnum">{data.order.ref}</span>} />
          <Row label="Total" value={total} />
          <Row label="Ticket" value="Not issued" />
        </dl>

        <div className="mt-3 flex flex-wrap gap-1.5 md:mt-4 [&_.btn]:!px-3 [&_.btn]:!py-1.5 [&_.btn]:!text-[0.72rem]">
          <Link href={data.order.type === "product" ? "/checkout" : "/events"} className="btn btn-primary">
            Try again
          </Link>
          <Link href="/contact" className="btn btn-ghost">Contact support</Link>
        </div>
      </Shell>
    );
  }

  /* ---------------- PENDING ---------------- */
  return (
    <Shell
      tone="pending"
      left={
        timedOut ? (
          <RefreshCw className="text-amber-400" size={36} strokeWidth={1.25} />
        ) : (
          <Loader2 className="animate-spin text-amber-400" size={36} strokeWidth={1.25} />
        )
      }
    >
      <h1 className="font-display text-[1.05rem] leading-tight md:text-[1.5rem]">
        {timedOut ? "Still waiting for confirmation" : "Waiting for your payment…"}
      </h1>

      <p className="mt-1.5 text-muted">
        {timedOut
          ? "We have not received confirmation yet. No ticket has been issued and you have not been double charged. Do not pay again. Check again in a moment."
          : isMobileMoney
            ? `A payment request was sent to your phone. Open the ${data.order.methodLabel} prompt and enter your PIN to approve ${total}.`
            : "Confirming your card payment. This usually takes a few seconds."}
      </p>

      {!timedOut && (
        <p className="mt-2 rounded-xl bg-amber-500/15 p-2 text-[0.7rem] md:text-[0.78rem]">
          <strong>Please do not close or refresh this page and do not pay again.</strong>{" "}
          Your tickets appear here automatically as soon as the payment is confirmed.
        </p>
      )}

      <dl className="mt-2 md:mt-3">
        <Row label="Booking" value={<span className="tnum">{data.order.ref}</span>} />
        <Row label="Total" value={total} />
        <Row label="Method" value={data.order.methodLabel} />
      </dl>

      {timedOut && (
        <button className="btn btn-primary mt-3 !px-3 !py-1.5 !text-[0.72rem]" onClick={() => setRound((r) => r + 1)}>
          Check status again
        </button>
      )}
    </Shell>
  );
}