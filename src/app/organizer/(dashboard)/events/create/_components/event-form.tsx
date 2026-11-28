"use client";

import { ImagePlus, Loader2, Pencil, Plus, Ticket, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { dateBlock, formatEventDate } from "@/lib/format";
import type { Key } from "@/lib/i18n/dictionaries";
import { useI18n } from "@/lib/i18n/provider";
import {
  CURRENCIES,
  draftSchema,
  issuesToErrors,
  kigaliToDate,
  publishSchema,
  type Currency,
  type FormValues,
  type TicketForm,
} from "@/lib/organizer/event-schema";
import { createEvent, loadTemplate } from "../actions";
import { Field, FieldError, inputCls } from "./field";
import { LocationPicker } from "./location-picker";
import { TicketModal } from "./ticket-modal";

type Cat = { id: number; name: string };
type Tpl = { id: number; title: string };

const FREE_TICKET_NAME = "Free admission";

function buildPayload(f: FormValues, publish: boolean, capacity: string) {
  // Free event with no custom tickets: create one default free ticket automatically
  const tickets =
    f.free && f.tickets.length === 0
      ? [
          {
            name: FREE_TICKET_NAME,
            description: "",
            price: 0,
            quantity: Number(capacity),
            kind: "non_consumable" as const,
            expiresAt: "",
            groupSize: null,
          },
        ]
      : f.tickets.map((t) => ({
          name: t.name.trim(),
          description: t.description.trim(),
          price: f.free ? 0 : Number(t.price),
          quantity: Number(t.quantity),
          kind: t.kind,
          expiresAt: t.expiresAt,
          groupSize: t.groupSize.trim() === "" ? null : Number(t.groupSize),
        }));

  const full = {
    title: f.title,
    description: f.description,
    categoryId: f.categoryId,
    coverUrl: f.coverUrl,
    startsAt: f.startsAt,
    endsAt: f.endsAt,
    venue: f.location.venue,
    address: f.location.address,
    city: f.location.city,
    country: f.location.country,
    latitude: f.location.latitude,
    longitude: f.location.longitude,
    free: f.free,
    currency: f.currency,
    tickets,
    publish,
  };
  if (publish) return full;
  // Drafts: leave out empty values so only what was filled in is validated
  return Object.fromEntries(
    Object.entries(full).filter(([, v]) => v !== "" && v !== null && !(typeof v === "number" && Number.isNaN(v))),
  );
}

export function EventForm({
  categories,
  templates,
  defaultStart,
  defaultEnd,
}: {
  categories: Cat[];
  templates: Tpl[];
  defaultStart: string;
  defaultEnd: string;
}) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [f, setF] = useState<FormValues>({
    title: "",
    description: "",
    categoryId: null,
    coverUrl: "",
    startsAt: defaultStart,
    endsAt: defaultEnd,
    location: { venue: "", address: "", city: "", country: "", latitude: null, longitude: null },
    free: false,
    currency: "RWF",
    tickets: [],
  });
  const [capacity, setCapacity] = useState("100");
  const [showCustom, setShowCustom] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [modal, setModal] = useState<{ index: number | null; ticket: TicketForm | null } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof FormValues>(k: K, v: FormValues[K]) {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((e) => {
      if (!e[k]) return e;
      const n = { ...e };
      delete n[k];
      return n;
    });
  }

  async function upload(file: File) {
    if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setErrors((e) => ({ ...e, coverUrl: "err.image" }));
      return;
    }
    setUploading(true);
    try {
      const r = await fetch("/api/organizer/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type, size: file.size }),
      });
      if (!r.ok) throw new Error();
      const { uploadUrl, publicUrl } = await r.json();
      const put = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!put.ok) throw new Error();
      set("coverUrl", publicUrl);
    } catch {
      setErrors((e) => ({ ...e, coverUrl: "err.upload" }));
    } finally {
      setUploading(false);
    }
  }

  function applyTemplate(id: string) {
    if (!id) return;
    start(async () => {
      const r = await loadTemplate(Number(id));
      if (r.ok) setF((p) => ({ ...p, ...r.values }));
    });
  }

  function setFree(free: boolean) {
    setF((p) => ({ ...p, free, tickets: free ? p.tickets.map((x) => ({ ...x, price: "0" })) : p.tickets }));
    setErrors((e) => {
      if (!e.tickets && !e.capacity) return e;
      const n = { ...e };
      delete n.tickets;
      delete n.capacity;
      return n;
    });
  }

  function saveTicket(ticket: TicketForm) {
    setF((p) => {
      const list = [...p.tickets];
      if (modal?.index == null) list.push(ticket);
      else list[modal.index] = ticket;
      return { ...p, tickets: list };
    });
    setErrors((e) => {
      const n = { ...e };
      delete n.tickets;
      return n;
    });
    setModal(null);
  }

  function submit(publish: boolean) {
    // Free event using the automatic ticket: capacity must be a whole number >= 1
    if (f.free && f.tickets.length === 0) {
      const n = Number(capacity);
      if (!Number.isInteger(n) || n < 1) {
        setErrors({ capacity: "err.required" });
        return;
      }
    }
    const payload = buildPayload(f, publish, capacity);
    const parsed = publish ? publishSchema.safeParse(payload) : draftSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(issuesToErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    start(async () => {
      const res = await createEvent(payload);
      if (res.ok) {
        router.push("/organizer/events");
        router.refresh();
      } else {
        setErrors(res.errors);
      }
    });
  }

  const start_ = f.startsAt ? kigaliToDate(f.startsAt) : null;
  const end_ = f.endsAt ? kigaliToDate(f.endsAt) : null;
  const validStart = start_ && !Number.isNaN(start_.getTime());
  const validEnd = end_ && !Number.isNaN(end_.getTime());
  const chip = validStart ? dateBlock(start_, locale) : null;
  const hasErrors = Object.keys(errors).length > 0;
  const busy = pending || uploading;

  // Ticket list/add button: always for paid events, optional for free events
  const showTicketList = !f.free || showCustom || f.tickets.length > 0;

  return (
    <div className="space-y-4">
      {hasErrors && (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {t((errors.form ?? "err.fixFields") as Key)}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left column */}
        <div className="space-y-4">
          {templates.length > 0 && (
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="mb-2 font-semibold">{t("ev.template")}</p>
              <select defaultValue="" onChange={(e) => applyTemplate(e.target.value)} className={inputCls} disabled={busy}>
                <option value="">{t("ev.templateSelect")}</option>
                {templates.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) upload(file);
              }}
              onClick={() => fileRef.current?.click()}
              className={cn(
                "relative flex aspect-[5/4] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-surface text-center",
                errors.coverUrl ? "border-red-500" : "border-line hover:border-accent",
              )}
            >
              {f.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.coverUrl} alt="" className="absolute inset-0 size-full object-cover" />
              ) : null}
              {uploading ? (
                <span className="relative flex items-center gap-2 rounded-lg bg-black/60 px-3 py-2 text-sm text-white">
                  <Loader2 className="size-4 animate-spin" /> {t("ev.flyerUploading")}
                </span>
              ) : f.coverUrl ? (
                <span className="relative rounded-lg bg-black/60 px-3 py-1.5 text-xs text-white">{t("ev.flyerReplace")}</span>
              ) : (
                <>
                  <ImagePlus className="size-12 text-muted" />
                  <p className="mt-3 text-lg font-semibold">{t("ev.flyer")}</p>
                  <p className="mt-1 text-xs text-muted">{t("ev.flyerFormats")}</p>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) upload(file);
                  e.target.value = "";
                }}
              />
            </div>
            <FieldError error={errors.coverUrl} />
          </div>

          <Field label={t("ev.name")} error={errors.title}>
            <input value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={190} className={inputCls} />
          </Field>

          <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-surface-2 leading-none">
                <span className="text-[10px] font-medium text-muted">{chip?.month ?? "-"}</span>
                <span className="text-lg font-semibold">{chip?.day ?? "-"}</span>
              </span>
              <p className="text-sm text-muted">
                {validStart ? formatEventDate(start_, locale) : "-"}
                {validEnd ? ` → ${formatEventDate(end_, locale)}` : ""}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t("ev.from")} error={errors.startsAt}>
                <input type="datetime-local" value={f.startsAt} onChange={(e) => set("startsAt", e.target.value)} className={inputCls} />
              </Field>
              <Field label={t("ev.to")} error={errors.endsAt}>
                <input type="datetime-local" value={f.endsAt} min={f.startsAt} onChange={(e) => set("endsAt", e.target.value)} className={inputCls} />
              </Field>
            </div>
          </div>

          <LocationPicker
            value={f.location}
            onChange={(loc) => {
              setF((p) => ({ ...p, location: loc }));
              setErrors((e) => {
                if (!e.location) return e;
                const n = { ...e };
                delete n.location;
                return n;
              });
            }}
            error={errors.location}
          />
        </div>

        {/* Right column */}
        <div className="space-y-4">
          <Field label={t("ev.about")} error={errors.description}>
            <textarea
              value={f.description}
              onChange={(e) => set("description", e.target.value)}
              rows={5}
              maxLength={1000}
              className={inputCls}
            />
            <p className="mt-1 text-right text-xs text-muted">{f.description.length}/1000</p>
          </Field>

          <Field label={t("ev.category")} error={errors.categoryId}>
            <select
              value={f.categoryId ?? ""}
              onChange={(e) => set("categoryId", e.target.value ? Number(e.target.value) : null)}
              className={inputCls}
            >
              <option value="">{t("ev.categorySelect")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="rounded-2xl border border-line bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <p className="font-semibold">{t("ev.tickets")}</p>
              <div className="flex items-center gap-3">
                {!f.free && (
                  <select
                    value={f.currency}
                    onChange={(e) => set("currency", e.target.value as Currency)}
                    className="rounded-lg border border-line bg-surface-2 px-2 py-1 text-sm"
                    aria-label={t("ev.currency")}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                )}
                <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
                  {t("ev.free")}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={f.free}
                    onClick={() => setFree(!f.free)}
                    className={cn("relative h-6 w-11 rounded-full transition-colors", f.free ? "bg-accent" : "bg-surface-2 border border-line")}
                  >
                    <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", f.free ? "left-[22px]" : "left-0.5")} />
                  </button>
                </label>
              </div>
            </div>

            <div className="space-y-3 p-4">
              {/* Free event, no custom tickets: just ask for the number of spots */}
              {f.free && f.tickets.length === 0 && (
                <Field label={t("ev.quantity")} error={errors.capacity}>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    value={capacity}
                    onChange={(e) => {
                      setCapacity(e.target.value);
                      setErrors((x) => {
                        if (!x.capacity) return x;
                        const n = { ...x };
                        delete n.capacity;
                        return n;
                      });
                    }}
                    className={inputCls}
                  />
                  <p className="mt-1 text-xs text-muted">
                    {t("ev.free")} · {FREE_TICKET_NAME}
                  </p>
                </Field>
              )}

              {showTicketList && (
                <>
                  {!f.free && f.tickets.length === 0 && <p className="text-sm text-muted">{t("ev.noTickets")}</p>}
                  {f.tickets.map((tk, i) => (
                    <div key={tk.key} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                        <Ticket className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{tk.name}</p>
                        <p className="text-xs text-muted">
                          {f.free ? t("ev.free") : `${Number(tk.price).toLocaleString()} ${f.currency}`} · {tk.quantity} ·{" "}
                          {tk.kind === "consumable" ? t("ev.consumable") : t("ev.nonConsumable")}
                        </p>
                      </div>
                      <button type="button" aria-label={t("ev.edit")} onClick={() => setModal({ index: i, ticket: tk })} className="rounded-lg p-2 text-muted hover:text-fg">
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={t("ev.remove")}
                        onClick={() => setF((p) => ({ ...p, tickets: p.tickets.filter((_, j) => j !== i) }))}
                        className="rounded-lg p-2 text-muted hover:text-red-500"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                  <FieldError error={errors.tickets} />
                  <button
                    type="button"
                    onClick={() => setModal({ index: null, ticket: null })}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line py-3 text-sm hover:border-accent"
                  >
                    <Plus className="size-4" /> {t("ev.addTickets")}
                  </button>
                </>
              )}

              {/* Free event: custom ticket types are optional */}
              {f.free && f.tickets.length === 0 && !showCustom && (
                <button
                  type="button"
                  onClick={() => setShowCustom(true)}
                  className="w-full text-center text-sm text-muted underline-offset-2 hover:text-fg hover:underline"
                >
                  {t("ev.addTickets")}
                </button>
              )}
              {f.free && f.tickets.length === 0 && <FieldError error={errors.tickets} />}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <button
              type="button"
              disabled={busy}
              onClick={() => submit(true)}
              className="rounded-xl bg-accent px-4 py-3 font-medium text-accent-fg shadow-md shadow-accent/30 hover:opacity-90 disabled:opacity-60"
            >
              {pending ? t("ev.saving") : t("ev.publish")}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => submit(false)}
              className="rounded-xl border border-line px-5 py-3 text-sm hover:bg-surface-2 disabled:opacity-60"
            >
              {t("ev.saveDraft")}
            </button>
          </div>
        </div>
      </div>

      {modal && (
        <TicketModal
          initial={modal.ticket}
          currency={f.currency}
          free={f.free}
          onSave={saveTicket}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}