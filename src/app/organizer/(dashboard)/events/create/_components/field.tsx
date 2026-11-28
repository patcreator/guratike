"use client";

import type { Key } from "@/lib/i18n/dictionaries";
import { useI18n } from "@/lib/i18n/provider";

export const inputCls =
  "w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-sm outline-none placeholder:text-muted focus:border-accent disabled:opacity-60";

export function FieldError({ error }: { error?: string }) {
  const { t } = useI18n();
  if (!error) return null;
  return <p className="mt-1 text-xs text-red-500">{t(error as Key) ?? error}</p>;
}

export function Field({
  label,
  optional,
  error,
  children,
}: {
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">
        {label} {optional && <span className="font-normal text-muted">({t("ev.optional")})</span>}
      </p>
      {children}
      <FieldError error={error} />
    </div>
  );
}