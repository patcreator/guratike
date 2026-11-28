"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Sticky right-hand panel that never hides its bottom (the Continue button).
 * - shorter than the viewport  → sticks 80px from the top
 * - taller than the viewport   → sticks so its bottom edge stays visible
 * Desktop only (the parent applies `lg:sticky`).
 */
export function StickyAside({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const GAP = 16;
    const NAV = 80;
    const update = () => {
      const top = Math.min(NAV, window.innerHeight - el.offsetHeight - GAP);
      el.style.top = `${top}px`;
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <aside ref={ref} id={id} className={className} style={{ top: 80 }}>
      {children}
    </aside>
  );
}