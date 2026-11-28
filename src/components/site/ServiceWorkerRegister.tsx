"use client";

import { useEffect } from "react";

const PERIODIC_TAG = "guratike-refresh";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    // Set NEXT_PUBLIC_SW_DEV=true in .env.local to test the worker with `next dev`
    const enabled =
      process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_SW_DEV === "true";
    if (!enabled) {
      console.info("[SW] registration skipped (development build)");
      return;
    }
    if (!("serviceWorker" in navigator)) {
      console.info("[SW] not supported in this browser");
      return;
    }

    const flushOutbox = () =>
      navigator.serviceWorker.controller?.postMessage({ type: "FLUSH_OUTBOX" });

    const onVisible = async () => {
      if (document.visibilityState !== "visible") return;
      const reg = await navigator.serviceWorker.getRegistration();
      reg?.update().catch(() => {});
    };

    const registerPeriodicSync = async () => {
      try {
        const reg: any = await navigator.serviceWorker.ready;
        if (!("periodicSync" in reg)) return;
        const status = await navigator.permissions.query({
          name: "periodic-background-sync" as PermissionName,
        });
        if (status.state === "granted") {
          await reg.periodicSync.register(PERIODIC_TAG, { minInterval: 24 * 60 * 60 * 1000 });
        }
      } catch {
        // Not supported (Safari, Firefox) or not installed: safe to ignore.
      }
    };

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        reg.addEventListener("updatefound", () => {
          const worker = reg.installing;
          worker?.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              window.dispatchEvent(new CustomEvent("guratike:sw-update"));
            }
          });
        });

        console.info("[SW] registered, scope:", reg.scope);
        reg.update().catch(() => {});
        registerPeriodicSync();
      } catch (err) {
        console.error("Service worker registration failed:", err);
      }
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    window.addEventListener("online", flushOutbox);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("online", flushOutbox);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}