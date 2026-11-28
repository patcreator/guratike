"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/format";
import { T } from "./theme";

export function Modal({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // A nested dialog (e.g. the checkout popup) is open: let it handle Escape first.
      if (document.querySelectorAll('[aria-modal="true"]').length > 1) return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black/70" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn(
          "relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-2xl border shadow-2xl",
          T.card,
          T.border,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 cursor-pointer rounded-full bg-black/50 p-1.5 text-white transition-colors hover:bg-black/70"
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  );
}