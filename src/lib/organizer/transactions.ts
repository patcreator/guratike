import "server-only";

import { desc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import {
  events,
  orders,
  withdrawals,
} from "@/db/schema";

export type OrganizerTransaction = {
  id: string;
  ref: string;
  amount: string;
  currency: string;
  type: "event_payment" | "withdrawal";
  email: string | null;
  phone: string | null;
  method: string | null;
  status: string;
  initiatedAt: string;
  eventTitle: string | null;
  paymentRef: string | null;
};

type OrderItem = {
  eventId?: number | string;
  event_id?: number | string;
  eventTitle?: string;
  title?: string;
};

export async function getOrganizerTransactions(
  organizerId: number,
): Promise<OrganizerTransaction[]> {
  const [organizerEvents, organizerWithdrawals] = await Promise.all([
    db
      .select({
        id: events.id,
        title: events.title,
      })
      .from(events)
      .where(eq(events.organizerId, organizerId)),

    db
      .select()
      .from(withdrawals)
      .where(eq(withdrawals.organizerId, organizerId))
      .orderBy(desc(withdrawals.requestedAt)),
  ]);

  const eventIds = organizerEvents.map((event) => event.id);

  let eventOrders: (typeof orders.$inferSelect)[] = [];

  if (eventIds.length > 0) {
    eventOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.type, "ticket"))
      .orderBy(desc(orders.createdAt));
  }

  const eventMap = new Map(
    organizerEvents.map((event) => [event.id, event.title]),
  );

  const payments: OrganizerTransaction[] = eventOrders
    .filter((order) => {
      const items = order.items as OrderItem[];

      return Array.isArray(items) && items.some((item) => {
        const eventId = Number(item.eventId ?? item.event_id);
        return eventMap.has(eventId);
      });
    })
    .map((order) => {
      const items = order.items as OrderItem[];

      const matchingItem = items.find((item) =>
        eventMap.has(Number(item.eventId ?? item.event_id)),
      );

      const eventId = Number(
        matchingItem?.eventId ?? matchingItem?.event_id,
      );

      return {
        id: `order-${order.id}`,
        ref: order.ref,
        amount: order.total,
        currency: order.currency,
        type: "event_payment" as const,
        email: order.email,
        phone: order.phone,
        method: order.paymentMethod,
        status: order.status,
        initiatedAt: order.createdAt.toISOString(),
        eventTitle: eventMap.get(eventId) ?? null,
        paymentRef: order.paymentRef,
      };
    });

  const payouts: OrganizerTransaction[] = organizerWithdrawals.map(
    (withdrawal) => ({
      id: `withdrawal-${withdrawal.id}`,
      ref: withdrawal.ref,
      amount: withdrawal.amount,
      currency: withdrawal.currency,
      type: "withdrawal",
      email: withdrawal.email,
      phone: withdrawal.phone,
      method: withdrawal.method,
      status: withdrawal.status,
      initiatedAt: withdrawal.requestedAt.toISOString(),
      eventTitle: null,
      paymentRef: withdrawal.providerRef,
    }),
  );

  return [...payments, ...payouts].sort(
    (a, b) =>
      new Date(b.initiatedAt).getTime() -
      new Date(a.initiatedAt).getTime(),
  );
}