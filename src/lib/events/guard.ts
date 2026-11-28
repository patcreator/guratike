type EventLike = {
  startsAt: Date | number | string;
  status?: string | null;
};

/** An event is closed for sales once it has started, or is past or cancelled. */
export function isEventClosed(event: EventLike) {
  const start = new Date(event.startsAt).getTime();
  return (
    event.status === "past" ||
    event.status === "cancelled" ||
    Number.isNaN(start) ||
    start <= Date.now()
  );
}

export const EVENT_CLOSED_MESSAGE = "This event has ended. Tickets are not available.";