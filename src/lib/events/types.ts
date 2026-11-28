export type SortBy = "date" | "price" | "name";

export type DatePreset =
  | "all" | "today" | "tomorrow" | "weekend"
  | "this-week" | "this-month" | "this-year"
  | "next-week" | "next-month" | "next-year";

export interface CodeLabel {
  code: string;
  label: string;
}

export interface CategoryItem {
  slug: string;
  name: string;
}

// Plain JSON only: this is passed from a server component to a client component.
export interface EventItem {
  id: number;
  slug: string;
  title: string;
  city: string;
  venue: string;
  /** Lowest ticket price still on sale. null = no tickets published yet. */
  price: number | null;
  organizer: string;
  organizerAvatar: string | null;
  image: string;
  categorySlug: string | null;
  categoryName: string | null;
  /** YYYY-MM-DD in Africa/Kigali time. Used for the calendar and date presets. */
  dateKey: string;
  /** Epoch milliseconds. Used for countdowns and sorting. */
  startsAt: number;
  featured: boolean;
  tags: string[];
}