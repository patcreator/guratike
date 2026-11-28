// Client-side helpers for the GURATIKE service worker. Import only from client components.

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/**
 * Ask permission and subscribe to push. Call it from a button click
 * (for example "Notify me about new events"), never on page load.
 * Needs NEXT_PUBLIC_VAPID_PUBLIC_KEY and a POST /api/push/subscribe route that stores the subscription.
 */
export async function subscribeToPush(): Promise<PushSubscription | null> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return null;

  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) {
    console.warn("NEXT_PUBLIC_VAPID_PUBLIC_KEY is not set");
    return null;
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return null;

  const reg = await navigator.serviceWorker.ready;
  const subscription =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(key) as BufferSource,
    }));

  await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(subscription),
  });

  return subscription;
}

/**
 * Queue a request so it is sent when the connection returns (Background Sync).
 * Only paths under /api/outbox/ are accepted by the worker. Never use it for payments.
 */
export async function queueRequest(
  url: string,
  body: unknown,
  method: "POST" | "PUT" | "PATCH" | "DELETE" = "POST"
) {
  const payload = {
    url,
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
  const controller = navigator.serviceWorker?.controller;
  if (controller) {
    controller.postMessage({ type: "QUEUE_REQUEST", payload });
    return "queued" as const;
  }
  await fetch(url, { method, headers: payload.headers, body: payload.body });
  return "sent" as const;
}

/** Call on sign-out so cached offline pages are not shown to the next person on this device. */
export function clearOfflinePages() {
  navigator.serviceWorker?.controller?.postMessage({ type: "CLEAR_PAGES" });
}