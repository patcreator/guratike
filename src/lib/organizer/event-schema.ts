import { z } from "zod";

export const CURRENCIES = ["RWF", "USD"] as const;
export const TICKET_KINDS = ["consumable", "non_consumable"] as const;
export type Currency = (typeof CURRENCIES)[number];
export type TicketKind = (typeof TICKET_KINDS)[number];

export type TicketForm = {
  key: string;
  name: string;
  description: string;
  price: string;
  quantity: string;
  kind: TicketKind;
  expiresAt: string;
  groupSize: string;
};
export type LocationForm = {
  venue: string;
  address: string;
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
};
export type FormValues = {
  title: string;
  description: string;
  categoryId: number | null;
  coverUrl: string;
  startsAt: string;
  endsAt: string;
  location: LocationForm;
  free: boolean;
  currency: Currency;
  tickets: TicketForm[];
};

const DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const D = /^\d{4}-\d{2}-\d{2}$/;

export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

/** Dates typed in the form are Kigali time (UTC+2, no daylight saving). */
export const kigaliToDate = (s: string) => new Date(`${s}:00+02:00`);

export const ticketSchema = z.object({
  name: z.string().trim().min(1, "err.required").max(120, "err.required"),
  description: z.string().trim().max(500, "err.long"),
  price: z.number().min(0, "err.price").max(100_000_000, "err.price"),
  quantity: z.number().int("err.quantity").min(1, "err.quantity").max(1_000_000, "err.quantity"),
  kind: z.enum(TICKET_KINDS),
  expiresAt: z.string().refine((v) => v === "" || D.test(v), "err.date"),
  groupSize: z.number().int("err.groupSize").min(1, "err.groupSize").max(100, "err.groupSize").nullable(),
});

const base = z.object({
  title: z.string().trim().min(3, "err.title").max(190, "err.title"),
  description: z.string().trim().min(10, "err.about").max(1000, "err.about"),
  categoryId: z.number().int().positive(),
  coverUrl: z.string().min(1, "err.cover").max(1000, "err.cover"),
  startsAt: z.string().regex(DT, "err.date"),
  endsAt: z.string().regex(DT, "err.date"),
  venue: z.string().trim().min(1, "err.location").max(190, "err.location"),
  address: z.string().trim().max(500, "err.long"),
  city: z.string().trim().max(120, "err.long"),
  country: z.string().trim().max(120, "err.long"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  free: z.boolean(),
  currency: z.enum(CURRENCIES),
  tickets: z.array(ticketSchema).max(20, "err.tooManyTickets"),
  publish: z.boolean(),
});

export const publishSchema = base.superRefine((d, ctx) => {
  const s = kigaliToDate(d.startsAt);
  const e = kigaliToDate(d.endsAt);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return;
  if (e <= s) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "err.dates" });
  if (s.getTime() < Date.now()) ctx.addIssue({ code: "custom", path: ["startsAt"], message: "err.future" });
  if (d.tickets.length === 0) ctx.addIssue({ code: "custom", path: ["tickets"], message: "err.ticketsRequired" });
});

/** Drafts only need a name and a start date. */
export const draftSchema = base
  .partial()
  .required({ title: true, startsAt: true })
  .superRefine((d, ctx) => {
    if (!d.endsAt) return;
    const s = kigaliToDate(d.startsAt);
    const e = kigaliToDate(d.endsAt);
    if (!Number.isNaN(s.getTime()) && !Number.isNaN(e.getTime()) && e <= s) {
      ctx.addIssue({ code: "custom", path: ["endsAt"], message: "err.dates" });
    }
  });

/** Turns zod issues into { fieldName: translationKey }. */
export function issuesToErrors(issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>) {
  const out: Record<string, string> = {};
  for (const i of issues) {
    let path = i.path.map(String).join(".");
    if (["venue", "latitude", "longitude"].includes(path)) path = "location";
    if (path.startsWith("tickets")) path = "tickets";
    const msg = i.message.startsWith("err.") ? i.message : path === "location" ? "err.location" : "err.required";
    if (!out[path]) out[path] = msg;
  }
  return out;
}