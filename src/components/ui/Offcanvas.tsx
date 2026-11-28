"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/format";
import { T } from "./theme";

/** Slide-in panel for small screens. */
export function Offcanvas({
  open,
  side,
  title,
  onClose,
  footer,
  children,
}: {
  open: boolean;
  side: "left" | "right";
  title: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className={cn("fixed inset-0 z-[60] lg:hidden", !open && "pointer-events-none")} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={cn("absolute inset-0 bg-black/60 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
      />
      <aside
        role="dialog"
        aria-label={title}
        className={cn(
          "absolute bottom-0 top-0 flex w-80 max-w-[85vw] flex-col shadow-2xl transition-transform duration-300",
          T.menu,
          T.border,
          side === "left" ? "left-0 border-r" : "right-0 border-l",
          open ? "translate-x-0" : side === "left" ? "-translate-x-full" : "translate-x-full",
        )}
      >
        <div className={cn("flex items-center justify-between border-b px-4 py-3", T.border)}>
          <span className="text-base font-bold">{title}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={cn("cursor-pointer rounded-lg p-1.5 transition-colors", T.muted, T.hover)}
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
        {footer && <div className={cn("border-t p-4", T.border)}>{footer}</div>}
      </aside>
    </div>
  );
}

export function MenuSection({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className={cn("mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider", T.muted)}>
        {icon}
        {title}
      </div>
      {children}
    </div>
  );
}