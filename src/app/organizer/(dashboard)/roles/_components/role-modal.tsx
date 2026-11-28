"use client";

import { X } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import type { Key } from "@/lib/i18n/dictionaries";
import { useI18n } from "@/lib/i18n/provider";
import { PERMISSIONS } from "@/lib/organizer/permissions";
import { saveRole } from "../actions";

export type RoleRow = {
  id: number;
  name: string;
  permissions: string[];
  createdLabel: string;
  updatedLabel: string;
};

export function RoleModal({
  role,
  onClose,
  onSaved,
}: {
  role: RoleRow | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useI18n();
  const [name, setName] = useState(role?.name ?? "");
  const [perms, setPerms] = useState<string[]>(role?.permissions ?? []);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const remaining = PERMISSIONS.filter((p) => !perms.includes(p));

  function submit() {
    setError(null);
    start(async () => {
      const res = await saveRole({ id: role?.id, name, permissions: perms });
      if (res.ok) onSaved();
      else setError(res.error);
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-line bg-surface p-5 shadow-2xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{role ? t("rol.editTitle") : t("rol.newTitle")}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted hover:text-fg">
            <X className="size-5" />
          </button>
        </div>

        <label className="mb-1.5 block text-sm font-medium">
          <span className="text-red-500">*</span> {t("rol.name")}
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-accent"
        />

        <p className="mb-1.5 mt-4 text-sm font-medium">
          <span className="text-red-500">*</span> {t("rol.permissions")}
        </p>
        <div className="min-h-12 rounded-xl border border-line bg-surface-2 p-2">
          {perms.length === 0 && <p className="px-1 py-1 text-sm text-muted">{t("rol.noPermissions")}</p>}
          <div className="flex flex-wrap gap-1.5">
            {perms.map((p) => (
              <span key={p} className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-xs">
                {p}
                <button
                  type="button"
                  aria-label={t("rol.delete")}
                  onClick={() => setPerms((x) => x.filter((v) => v !== p))}
                  className="text-muted hover:text-fg"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
        {remaining.length > 0 && (
          <select
            value=""
            onChange={(e) => e.target.value && setPerms((x) => [...x, e.target.value])}
            className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-muted outline-none focus:border-accent"
          >
            <option value="">{t("rol.addPermission")}</option>
            {remaining.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        )}

        {error && <p className="mt-3 text-sm text-red-500">{t(error as Key)}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-line px-4 py-2 text-sm hover:bg-surface-2">
            {t("common.cancel")}
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="rounded-xl bg-accent px-5 py-2 text-sm font-medium text-accent-fg hover:opacity-90 disabled:opacity-60"
          >
            {pending ? t("ev.saving") : t("rol.save")}
          </button>
        </div>
      </div>
    </div>
  );
}