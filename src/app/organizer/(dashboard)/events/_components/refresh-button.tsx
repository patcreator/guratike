"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";

export function RefreshButton() {
  const router = useRouter();
  const { t } = useI18n();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(() => router.refresh())}
      disabled={pending}
      aria-label={t("evl.refresh")}
      title={t("evl.refresh")}
      className="flex size-10 items-center justify-center rounded-xl border border-line text-muted hover:text-fg disabled:opacity-60"
    >
      <RefreshCw className={cn("size-4", pending && "animate-spin")} />
    </button>
  );
}