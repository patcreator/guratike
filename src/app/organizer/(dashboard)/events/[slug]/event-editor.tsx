"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateEvent } from "./actions";

type EventData = {
  id: number;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  venue: string;
  address: string | null;
  city: string;
  country: string;
  startsAt: Date;
  endsAt: Date | null;
  coverUrl: string | null;
  published: boolean;
};

type TicketData = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  currency: string;
  quantityTotal: number;
  quantitySold: number;
  published: boolean;
};

function toLocalDateTime(date: Date | null) {
  if (!date) return "";

  const value = new Date(date);
  const offset = value.getTimezoneOffset() * 60000;

  return new Date(value.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent";

const labelClass = "mb-1.5 block text-sm font-medium";

export function EventEditor({
  event,
  tickets,
}: {
  event: EventData;
  tickets: TicketData[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [form, setForm] = useState({
    title: event.title,
    tagline: event.tagline ?? "",
    description: event.description ?? "",
    venue: event.venue,
    address: event.address ?? "",
    city: event.city,
    country: event.country,
    startsAt: toLocalDateTime(event.startsAt),
    endsAt: toLocalDateTime(event.endsAt),
    coverUrl: event.coverUrl ?? "",
    published: event.published,
  });

  const [message, setMessage] = useState("");

  function change(
    key: keyof typeof form,
    value: string | boolean,
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function save() {
    setMessage("");

    startTransition(async () => {
      const result = await updateEvent(event.slug, form);

      if (!result.ok) {
        setMessage(result.error ?? "Update failed.");
        return;
      }

      setMessage("Event updated successfully.");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-5 text-lg font-semibold">
            Event information
          </h2>

          <div className="space-y-4">
            <div>
              <label className={labelClass}>Event title</label>
              <input
                className={inputClass}
                value={form.title}
                maxLength={190}
                onChange={(e) => change("title", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Tagline</label>
              <input
                className={inputClass}
                value={form.tagline}
                onChange={(e) => change("tagline", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                className={`${inputClass} min-h-40 resize-y`}
                value={form.description}
                onChange={(e) => change("description", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Cover image URL</label>
              <input
                className={inputClass}
                value={form.coverUrl}
                onChange={(e) => change("coverUrl", e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-5 text-lg font-semibold">
            Date and time
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Starts at</label>
              <input
                type="datetime-local"
                className={inputClass}
                value={form.startsAt}
                onChange={(e) => change("startsAt", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Ends at</label>
              <input
                type="datetime-local"
                className={inputClass}
                value={form.endsAt}
                onChange={(e) => change("endsAt", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-5 text-lg font-semibold">
            Location
          </h2>

          <div className="space-y-4">
            <div>
              <label className={labelClass}>Venue</label>
              <input
                className={inputClass}
                value={form.venue}
                onChange={(e) => change("venue", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Address</label>
              <input
                className={inputClass}
                value={form.address}
                onChange={(e) => change("address", e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>City</label>
                <input
                  className={inputClass}
                  value={form.city}
                  onChange={(e) => change("city", e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>Country</label>
                <input
                  className={inputClass}
                  value={form.country}
                  onChange={(e) => change("country", e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Publishing
          </h2>

          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => change("published", e.target.checked)}
              className="size-4 accent-current"
            />
            <span className="text-sm">
              Publish this event
            </span>
          </label>
        </section>

        {message && (
          <p className="rounded-xl border border-line bg-surface p-3 text-sm">
            {message}
          </p>
        )}

        <button
          type="button"
          disabled={pending}
          onClick={save}
          className="w-full rounded-xl bg-accent px-5 py-3 font-semibold text-accent-fg hover:opacity-90 disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>
      </div>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 font-semibold">Event preview</h2>

          {form.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.coverUrl}
              alt={form.title}
              className="mb-4 aspect-video w-full rounded-xl object-cover"
            />
          ) : (
            <div className="mb-4 aspect-video rounded-xl bg-surface-2" />
          )}

          <h3 className="font-semibold">{form.title}</h3>
          <p className="mt-1 text-sm text-muted">
            {form.venue}, {form.city}
          </p>

          <p className="mt-2 text-xs text-muted">
            {event.slug}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 font-semibold">
            Ticket types ({tickets.length})
          </h2>

          {tickets.length === 0 ? (
            <p className="text-sm text-muted">
              No tickets have been created.
            </p>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-xl border border-line p-3"
                >
                  <p className="font-medium">{ticket.name}</p>

                  <p className="mt-1 text-sm text-muted">
                    {Number(ticket.price).toLocaleString()}{" "}
                    {ticket.currency}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {ticket.quantitySold} sold /{" "}
                    {ticket.quantityTotal} total
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="mt-3 text-xs text-muted">
            Ticket editing is separate so existing sales and
            ticket records are not accidentally changed.
          </p>
        </div>
      </aside>
    </div>
  );
}