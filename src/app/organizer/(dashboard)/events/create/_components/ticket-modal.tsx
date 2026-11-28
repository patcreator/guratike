"use client";

import { ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";
import { issuesToErrors, ticketSchema, uid, type TicketForm } from "@/lib/organizer/event-schema";
import { Field, inputCls } from "./field";

export function TicketModal({
  initial,
  currency,
  free,
  onSave,
  onClose,
}: {
  initial: TicketForm | null;
  currency: string;
  free: boolean;
  onSave: (t: TicketForm) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [v, setV] = useState<TicketForm>(
    () =>
      initial ?? {
        key: uid(),
        name: "Regular",
        description: "",
        price: free ? "0" : "1000",
        quantity: "100",
        kind: "non_consumable",
        expiresAt: "",
        groupSize: "",
      },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [extra, setExtra] = useState(Boolean(initial?.expiresAt || initial?.groupSize));

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const up = <K extends keyof TicketForm>(k: K, val: TicketForm[K]) => setV((p) => ({ ...p, [k]: val }));

  function save() {
    const payload = {
      name: v.name.trim(),
      description: v.description.trim(),
      price: free ? 0 : v.price.trim() === "" ? NaN : Number(v.price),
      quantity: Number(v.quantity),
      kind: v.kind,
      expiresAt: v.expiresAt,
      groupSize: v.groupSize.trim() === "" ? null : Number(v.groupSize),
    };
    const r = ticketSchema.safeParse(payload);
    if (!r.success) return setErrors(issuesToErrors(r.error.issues));
    onSave({ ...v, name: payload.name, description: payload.description, price: String(payload.price) });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-line bg-surface p-5 shadow-2xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{initial ? t("ev.editTicket") : t("ev.newTicket")}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted hover:text-fg">
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-4">
          <Field label={t("ev.ticketName")} error={errors.name}>
            <input value={v.name} onChange={(e) => up("name", e.target.value)} className={inputCls} maxLength={120} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label={`${t("ev.price")} (${currency})`} error={errors.price}>
              <input
                type="number"
                min={0}
                step="any"
                inputMode="decimal"
                value={free ? "0" : v.price}
                disabled={free}
                onChange={(e) => up("price", e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label={t("ev.quantity")} error={errors.quantity}>
              <input type="number" min={1} step={1} value={v.quantity} onChange={(e) => up("quantity", e.target.value)} className={inputCls} />
            </Field>
          </div>

          <Field label={t("ev.type")}>
            <select value={v.kind} onChange={(e) => up("kind", e.target.value as TicketForm["kind"])} className={inputCls}>
              <option value="non_consumable">{t("ev.nonConsumable")}</option>
              <option value="consumable">{t("ev.consumable")}</option>
            </select>
          </Field>

          <Field label={t("ev.description")} optional error={errors.description}>
            <textarea value={v.description} onChange={(e) => up("description", e.target.value)} rows={2} maxLength={500} className={inputCls} />
          </Field>

          <div className="rounded-xl border border-line">
            <button type="button" onClick={() => setExtra((x) => !x)} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm">
              <ChevronRight className={cn("size-4 transition-transform", extra && "rotate-90")} />
              {t("ev.extraInfo")}
            </button>
            {extra && (
              <div className="grid grid-cols-2 gap-3 border-t border-line p-3">
                <Field label={t("ev.expiry")} error={errors.expiresAt}>
                  <input type="date" value={v.expiresAt} onChange={(e) => up("expiresAt", e.target.value)} className={inputCls} />
                </Field>
                <Field label={t("ev.groupSize")} error={errors.groupSize}>
                  <input type="number" min={1} max={100} value={v.groupSize} onChange={(e) => up("groupSize", e.target.value)} className={inputCls} />
                </Field>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-line px-4 py-2 text-sm hover:bg-surface-2">
            {t("common.cancel")}
          </button>
          <button type="button" onClick={save} className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:opacity-90">
            {t("ev.saveTicket")}
          </button>
        </div>
      </div>
    </div>
  );
}