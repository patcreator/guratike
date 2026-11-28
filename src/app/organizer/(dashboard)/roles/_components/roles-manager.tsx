"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Key } from "@/lib/i18n/dictionaries";
import { useI18n } from "@/lib/i18n/provider";
import { deleteRole } from "../actions";
import { RoleModal, type RoleRow } from "./role-modal";

const card = "rounded-2xl border border-line bg-surface";
const rowBtn =
  "rounded-xl border px-3.5 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40";

export function RolesManager({
  roles,
  owner,
}: {
  roles: RoleRow[];
  owner: { createdLabel: string; updatedLabel: string };
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<RoleRow | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function remove(r: RoleRow) {
    if (!window.confirm(t("rol.confirmDelete", { name: r.name }))) return;
    setError(null);
    start(async () => {
      const res = await deleteRole(r.id);
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  }

  return (
    <div className="space-y-4">
      <div className={`${card} flex items-center justify-between gap-3 p-4`}>
        <h1 className="text-xl font-semibold">{t("rol.title")}</h1>
        <button
          type="button"
          onClick={() => setEditing("new")}
          aria-label={t("rol.add")}
          title={t("rol.add")}
          className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-fg shadow-md shadow-accent/30 hover:opacity-90"
        >
          <Plus className="size-5" />
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {t(error as Key)}
        </p>
      )}

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="bg-surface-2 text-left text-muted">
              <th className="px-4 py-3 font-medium">{t("rol.name")}</th>
              <th className="px-4 py-3 font-medium">{t("rol.created")}</th>
              <th className="px-4 py-3 font-medium">{t("rol.updated")}</th>
              <th className="px-4 py-3 font-medium">{t("rol.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id} className="border-t border-line hover:bg-surface-2">
                <td className="px-4 py-3 align-middle font-medium">{r.name}</td>
                <td className="whitespace-nowrap px-4 py-3 align-middle">{r.createdLabel}</td>
                <td className="whitespace-nowrap px-4 py-3 align-middle">{r.updatedLabel}</td>
                <td className="px-4 py-3 align-middle">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => remove(r)}
                      className={`${rowBtn} border-red-500/60 text-red-500 hover:bg-red-500/10`}
                    >
                      {t("rol.delete")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(r)}
                      className={`${rowBtn} border-line hover:bg-surface-2`}
                    >
                      {t("rol.edit")}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {/* Owner is built in: everything allowed, nothing editable */}
            <tr className="border-t border-line">
              <td className="px-4 py-3 align-middle font-medium">{t("top.owner")}</td>
              <td className="whitespace-nowrap px-4 py-3 align-middle">{owner.createdLabel}</td>
              <td className="whitespace-nowrap px-4 py-3 align-middle">{owner.updatedLabel}</td>
              <td className="px-4 py-3 align-middle">
                <div className="flex items-center gap-2">
                  <button type="button" disabled className={`${rowBtn} border-line text-muted`}>
                    {t("rol.delete")}
                  </button>
                  <button type="button" disabled className={`${rowBtn} border-line text-muted`}>
                    {t("rol.edit")}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {editing && (
        <RoleModal
          role={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}