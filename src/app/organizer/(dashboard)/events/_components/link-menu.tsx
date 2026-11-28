"use client";

import { Check, Copy, ExternalLink, Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/lib/i18n/provider";
import { copyText } from "./copy";

export function LinkMenu({ slug, disabled }: { slug: string; disabled?: boolean }) {
  const { t } = useI18n();
  const btn = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const [copied, setCopied] = useState(false);

  function toggle() {
    if (pos) return setPos(null);
    const r = btn.current!.getBoundingClientRect();
    setPos({ top: r.bottom + 6, right: window.innerWidth - r.right });
  }

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", key);
    };
  }, [pos]);

  async function copy() {
    if (await copyText(`${window.location.origin}/events/${slug}`)) {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setPos(null);
      }, 900);
    }
  }

  const item = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface-2";

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        disabled={disabled}
        aria-label={t("evl.link")}
        title={t("evl.link")}
        className="flex size-9 items-center justify-center rounded-xl border border-line text-muted hover:text-fg disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Link2 className="size-4" />
      </button>

      {pos &&
        createPortal(
          <>
            <div className="fixed inset-0 z-40" onClick={() => setPos(null)} />
            <div
              className="fixed z-50 w-44 rounded-xl border border-line bg-surface p-1 shadow-xl"
              style={{ top: pos.top, right: pos.right }}
            >
              <a href={`/events/${slug}`} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setPos(null)}>
                <ExternalLink className="size-4" /> {t("evl.openLink")}
              </a>
              <button type="button" onClick={copy} className={item}>
                {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
                {copied ? t("evl.copied") : t("evl.copyLink")}
              </button>
            </div>
          </>,
          document.querySelector("[data-theme]") ?? document.body,
        )}
    </>
  );
}