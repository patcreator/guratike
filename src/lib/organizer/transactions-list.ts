import { and, asc, desc, eq, inArray, isNotNull, notInArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { events, orders, tickets } from "@/db/schema";
import { PAID_STATUSES } from "./analytics";

export const PER_PAGE_OPTIONS = [10, 25, 50, 100] as const;
export const DEFAULT_PER_PAGE = 25;

export type TxStatus = "success" | "pending" | "failed";
export type TxSort = "type" | "method";
export const STATUSES: TxStatus[] = ["success", "pending", "failed"];

export function txStatus(status: string): TxStatus {
  if (PAID_STATUSES.includes(status)) return "success";
  if (status === "pending") return "pending";
  return "failed";
}

export function parseList(v: string | undefined) {
  return (v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length <= 40)
    .slice(0, 20);
}

// An order belongs to this organizer when it holds a ticket for one of their events
const mine = (organizerId: number) =>
  sql`exists (select 1 from ${tickets} inner join ${events} on ${events.id} = ${tickets.eventId} where ${tickets.orderId} = ${orders.id} and ${events.organizerId} = ${organizerId})`;

export async function getTransactionsPage(
  organizerId: number,
  opts: {
    types: string[];
    methods: string[];
    status?: string;
    sort?: string;
    dir?: string;
    page?: number;
    perPage?: number;
  },
) {
  const perPage = (PER_PAGE_OPTIONS as readonly number[]).includes(opts.perPage ?? 0)
    ? opts.perPage!
    : DEFAULT_PER_PAGE;
  const status = (STATUSES as string[]).includes(opts.status ?? "") ? (opts.status as TxStatus) : undefined;
  const sort: TxSort | undefined = opts.sort === "type" || opts.sort === "method" ? opts.sort : undefined;
  const dir = opts.dir === "desc" ? "desc" : "asc";

  const statusCond =
    status === "success"
      ? inArray(orders.status, PAID_STATUSES)
      : status === "pending"
        ? eq(orders.status, "pending")
        : status === "failed"
          ? notInArray(orders.status, [...PAID_STATUSES, "pending"])
          : undefined;

  const where = and(
    mine(organizerId),
    opts.types.length ? inArray(orders.type, opts.types) : undefined,
    opts.methods.length ? inArray(orders.paymentMethod, opts.methods) : undefined,
    statusCond,
  );

  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(orders).where(where);
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, Math.floor(opts.page ?? 1) || 1), pages);

  const by = dir === "desc" ? desc : asc;
  const orderBy =
    sort === "type"
      ? [by(orders.type), desc(orders.createdAt), desc(orders.id)]
      : sort === "method"
        ? [by(orders.paymentMethod), desc(orders.createdAt), desc(orders.id)]
        : [desc(orders.createdAt), desc(orders.id)];

  const rows = await db
    .select({
      id: orders.id,
      type: orders.type,
      status: orders.status,
      email: orders.email,
      phone: orders.phone,
      total: orders.total,
      currency: orders.currency,
      method: orders.paymentMethod,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(where)
    .orderBy(...orderBy)
    .limit(perPage)
    .offset((page - 1) * perPage);

  // Filter options come from the data itself
  const typeRows = await db
    .selectDistinct({ v: orders.type })
    .from(orders)
    .where(mine(organizerId))
    .orderBy(asc(orders.type));
  const methodRows = await db
    .selectDistinct({ v: orders.paymentMethod })
    .from(orders)
    .where(and(mine(organizerId), isNotNull(orders.paymentMethod)))
    .orderBy(asc(orders.paymentMethod));

  return {
    total,
    pages,
    page,
    perPage,
    status,
    sort,
    dir: sort ? dir : undefined,
    rows,
    typeOptions: typeRows.map((r) => r.v),
    methodOptions: methodRows.map((r) => r.v).filter((v): v is string => !!v),
  };
}