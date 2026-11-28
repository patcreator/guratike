"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { copyText } from "./copy";

export function CopyCode({ code }: { code: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);

  async function copy() {
    if (await copyText(code)) {
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={t("evl.copyCode")}
      title={done ? t("evl.copied") : t("evl.copyCode")}
      className="ml-1.5 inline-flex align-middle text-accent hover:opacity-80"
    >
      {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  );
}