import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { db, ensureSeeded } from "@/db";
import { events, orders, ticketTypes } from "@/db/schema";
import { makeRef } from "@/lib/format";
import { parsePayer } from "@/lib/payments";
import {
  confirmOrderPaid,
  failOrderAndReleaseInventory,
  reserveTicketLines,
  SoldOutError,
  type TicketLine,
} from "@/lib/order-fulfillment";
import { startPayment } from "@/lib/payment-flow";
import { errorResponse } from "@/lib/api-error";
import { EVENT_CLOSED_MESSAGE, isEventClosed } from "@/lib/events/guard";
import { orderToken } from "@/lib/tickets";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_FREE_PER_ORDER = 4;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function handle(req: NextRequest) {
  await ensureSeeded();
  const body = await req.json().catch(() => ({}));

  const eventId = Number(body.eventId);
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (!eventId || !rawItems.length) {
    return NextResponse.json({ error: "Please choose your tickets." }, { status: 400 });
  }

  const [event] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.published, true)))
    .limit(1);
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });

  // Server-side block: no tickets for events that have started, are past or are cancelled.
  if (isEventClosed(event)) {
    return NextResponse.json({ error: EVENT_CLOSED_MESSAGE }, { status: 410 });
  }

  // Prices ALWAYS come from the database, never from the browser.
  const tiers = await db
    .select()
    .from(ticketTypes)
    .where(and(eq(ticketTypes.eventId, eventId), eq(ticketTypes.published, true)));

  const wanted = new Map<number, number>();
  for (const item of rawItems) {
    const id = Number(item?.ticketTypeId);
    const qty = Math.max(0, Math.min(10, Math.floor(Number(item?.qty) || 0)));
    if (id && qty) wanted.set(id, Math.min(10, (wanted.get(id) ?? 0) + qty));
  }

  const lines: TicketLine[] = [];
  for (const [id, qty] of wanted) {
    const tier = tiers.find((t) => t.id === id);
    if (!tier) continue;
    lines.push({ label: tier.name, qty, price: Number(tier.price), ticketTypeId: tier.id });
  }
  if (!lines.length) {
    return NextResponse.json({ error: "No valid tickets selected." }, { status: 400 });
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);

  /* ------------------------------------------------------------------ */
  /* FREE ORDER: no payment provider, no phone, no fees                  */
  /* ------------------------------------------------------------------ */
  if (subtotal === 0) {
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
    if (!rateLimit(`free-order:${ip}`, 5, 60_000)) {
      return NextResponse.json({ error: "Too many requests. Please wait a minute and try again." }, { status: 429 });
    }

    const totalQty = lines.reduce((s, l) => s + l.qty, 0);
    if (totalQty > MAX_FREE_PER_ORDER) {
      return NextResponse.json(
        { error: `You can get at most ${MAX_FREE_PER_ORDER} free tickets per order.` },
        { status: 400 },
      );
    }

    const email = String(body.email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 190) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    const name = String(body.name || "").trim().slice(0, 190) || email.split("@")[0];

    const ref = makeRef("SIN");
    const now = new Date();

    let order;
    try {
      order = await db.transaction(async (tx) => {
        await reserveTicketLines(tx, lines);
        const [row] = await tx
          .insert(orders)
          .values({
            ref,
            type: "ticket",
            status: "pending", // flipped to "paid" by confirmOrderPaid below
            customerName: name,
            email,
            phone: null,
            items: lines,
            subtotal: "0",
            fees: "0",
            total: "0",
            currency: "RWF",
            paymentMethod: "free",
            paymentRef: null,
            notes: String(body.notes || "").trim() || null,
            createdAt: now,
            updatedAt: now,
          })
          .returning();
        return row;
      });
    } catch (error) {
      if (error instanceof SoldOutError) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }
      throw error;
    }

    try {
      await confirmOrderPaid(order.id); // creates the tickets and sends the email
    } catch (error) {
      console.error("[free-order] fulfilment failed", ref, error);
      await failOrderAndReleaseInventory(order.id, "Could not create the tickets.");
      return NextResponse.json({ error: "We could not create your tickets. Please try again." }, { status: 500 });
    }

    return NextResponse.json({ order: { ref }, access: orderToken(ref), free: true });
  }

  /* ------------------------------------------------------------------ */
  /* PAID ORDER (unchanged)                                              */
  /* ------------------------------------------------------------------ */
  const payer = parsePayer(body);
  if (!payer.ok) return NextResponse.json({ error: payer.error }, { status: 400 });

  const fees = Math.round(subtotal * 0.03);
  const total = subtotal + fees;
  if (total <= 0) return NextResponse.json({ error: "Invalid order total." }, { status: 400 });

  const ref = makeRef("SIN");
  const depositId = payer.method === "card" ? null : randomUUID();
  const now = new Date();

  // Reserve stock + create the pending order atomically.
  let order;
  try {
    order = await db.transaction(async (tx) => {
      await reserveTicketLines(tx, lines);
      const [row] = await tx
        .insert(orders)
        .values({
          ref,
          type: "ticket",
          status: "pending",
          customerName: payer.name,
          email: payer.email,
          phone: payer.msisdn,
          items: lines,
          subtotal: String(subtotal),
          fees: String(fees),
          total: String(total),
          currency: "RWF",
          paymentMethod: payer.method, // "mtn" | "airtel" | "card"
          paymentRef: depositId, // pawaPay deposit id is known up front
          notes: String(body.notes || "").trim() || null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      return row;
    });
  } catch (error) {
    if (error instanceof SoldOutError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }

  const started = await startPayment({
    order,
    method: payer.method,
    msisdn: payer.msisdn,
    description: `${event.title} - ${lines.map((l) => `${l.qty} x ${l.label}`).join(", ")}`,
  });
  if (!started.ok) return NextResponse.json({ error: started.error }, { status: 422 });

  return NextResponse.json(started.body);
}

export async function POST(req: NextRequest) {
  try {
    return await handle(req);
  } catch (error) {
    return errorResponse(error, "orders");
  }
}