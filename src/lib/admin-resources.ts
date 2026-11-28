import {
  comments,
  contactMessages,
  events,
  media,
  newsletters,
  orders,
  pages,
  posts,
  socialLinks,
  subscribers,
  ticketTypes,
  tickets,
  organizers,
  categories,
  admins,
  settings,
  emailLogs,
} from "@/db/schema";

export type FieldType =
  | "text"
  | "textarea"
  | "rich"
  | "number"
  | "checkbox"
  | "select"
  | "date"
  | "json"
  | "image"
  | "readonly";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  options?: Array<{ value: string; label: string }>;
  ref?: string;
  refLabel?: string;
  help?: string;
  half?: boolean;
};

export type ResourceConfig = {
  key: string;
  label: string;
  singular: string;
  table: any;
  titleField: string;
  fields: Field[];
  columns: string[];
  readOnly?: boolean;
  searchable?: string[];
};

const publishedField: Field = { name: "published", label: "Visible on site", type: "checkbox", half: true };

export const RESOURCES: Record<string, ResourceConfig> = {
  events: {
    key: "events",
    label: "Events",
    singular: "event",
    table: events,
    titleField: "title",
    columns: ["title", "venue", "startsAt", "status", "featured", "published"],
    searchable: ["title", "venue", "city"],
    fields: [
      { name: "title", label: "Title", type: "text", half: true },
      { name: "slug", label: "URL slug", type: "text", half: true },
      { name: "organizerId", label: "Organizer", type: "select", ref: "organizers", refLabel: "name", half: true },
      { name: "categoryId", label: "Category", type: "select", ref: "categories", refLabel: "name", half: true },
      { name: "status", label: "Status", type: "select", options: [
        { value: "upcoming", label: "Upcoming" },
        { value: "past", label: "Past event" },
        { value: "cancelled", label: "Cancelled" },
      ], half: true },
      { name: "ussdCode", label: "USSD code", type: "text", half: true, help: "Attendees dial *SHORTCODE*code#" },
      { name: "venue", label: "Venue", type: "text", half: true },
      { name: "address", label: "Address", type: "text", half: true },
      { name: "city", label: "City", type: "text", half: true },
      { name: "country", label: "Country", type: "text", half: true },
      { name: "latitude", label: "Latitude", type: "number", half: true },
      { name: "longitude", label: "Longitude", type: "number", half: true },
      { name: "startsAt", label: "Starts", type: "date", half: true },
      { name: "endsAt", label: "Ends", type: "date", half: true },
      { name: "doorsAt", label: "Doors open", type: "date", half: true },
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "description", label: "Description", type: "rich" },
      { name: "coverUrl", label: "Cover image", type: "image" },
      { name: "tags", label: "Tags (JSON array of strings)", type: "json" },
      { name: "gallery", label: "Photo gallery (JSON array of URLs)", type: "json" },
      { name: "videos", label: "Video IDs (JSON array of YouTube IDs)", type: "json" },
      { name: "streamUrl", label: "Stream URL", type: "text" },
      { name: "featured", label: "Featured", type: "checkbox", half: true },
      { name: "featuredOrder", label: "Featured order", type: "number", half: true },
      publishedField,
    ],
  },
  ticketTypes: {
    key: "ticketTypes",
    label: "Ticket Tiers",
    singular: "ticket tier",
    table: ticketTypes,
    titleField: "name",
    columns: ["name", "eventId", "price", "quantityTotal", "quantitySold", "published"],
    searchable: ["name"],
    fields: [
      { name: "eventId", label: "Event", type: "select", ref: "events", refLabel: "title" },
      { name: "name", label: "Tier name", type: "text", half: true },
      { name: "price", label: "Price", type: "number", half: true },
      { name: "currency", label: "Currency", type: "text", half: true },
      { name: "quantityTotal", label: "Seats available", type: "number", half: true },
      { name: "quantitySold", label: "Seats sold", type: "number", half: true },
      { name: "description", label: "Description", type: "text" },
      { name: "sortOrder", label: "Sort order", type: "number", half: true },
      publishedField,
    ],
  },
  organizers: {
    key: "organizers",
    label: "Organizers",
    singular: "organizer",
    table: organizers,
    titleField: "name",
    columns: ["name", "username", "verified", "followersCount", "published"],
    searchable: ["name", "username"],
    fields: [
      { name: "name", label: "Name", type: "text", half: true },
      { name: "username", label: "Username", type: "text", half: true, help: "Used in /organizers/username" },
      { name: "avatarUrl", label: "Profile picture", type: "image", half: true },
      { name: "coverUrl", label: "Background picture", type: "image", half: true },
      { name: "bio", label: "Bio", type: "textarea" },
      { name: "verified", label: "Verified", type: "checkbox", half: true },
      publishedField,
    ],
  },
  categories: {
    key: "categories",
    label: "Categories",
    singular: "category",
    table: categories,
    titleField: "name",
    columns: ["name", "slug", "sortOrder", "published"],
    searchable: ["name", "slug"],
    fields: [
      { name: "name", label: "Name", type: "text", half: true },
      { name: "slug", label: "URL slug", type: "text", half: true },
      { name: "icon", label: "Icon name", type: "text", half: true },
      { name: "sortOrder", label: "Sort order", type: "number", half: true },
      publishedField,
    ],
  },
  orders: {
    key: "orders",
    label: "Orders & Bookings",
    singular: "order",
    table: orders,
    titleField: "ref",
    columns: ["ref", "customerName", "total", "paymentMethod", "status"],
    searchable: ["ref", "customerName", "email"],
    fields: [
      { name: "ref", label: "Reference", type: "readonly", half: true },
      { name: "type", label: "Type", type: "readonly", half: true },
      { name: "status", label: "Status", type: "select", options: [
        { value: "pending", label: "Pending" },
        { value: "paid", label: "Paid" },
        { value: "failed", label: "Failed" },
        { value: "refunded", label: "Refunded" },
      ], half: true },
      { name: "customerName", label: "Customer", type: "text", half: true },
      { name: "email", label: "Email", type: "text", half: true },
      { name: "phone", label: "Phone", type: "text", half: true },
      { name: "paymentMethod", label: "Payment method", type: "text", half: true },
      { name: "paymentRef", label: "Payment reference", type: "text", half: true },
      { name: "total", label: "Total", type: "readonly", half: true },
      { name: "items", label: "Items", type: "json" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  tickets: {
    key: "tickets",
    label: "Issued Tickets",
    singular: "ticket",
    table: tickets,
    titleField: "code",
    columns: ["code", "tierName", "holderName", "status", "checkedInAt"],
    searchable: ["code", "holderName", "tierName"],
    readOnly: true,
    fields: [
      { name: "code", label: "Code", type: "readonly", half: true },
      { name: "tierName", label: "Tier", type: "readonly", half: true },
      { name: "holderName", label: "Holder", type: "readonly", half: true },
      { name: "status", label: "Status", type: "readonly", half: true },
    ],
  },
  posts: {
    key: "posts",
    label: "News & Blog",
    singular: "article",
    table: posts,
    titleField: "title",
    columns: ["title", "category", "author", "publishedAt", "views", "published"],
    searchable: ["title", "excerpt"],
    fields: [
      { name: "title", label: "Title", type: "text", half: true },
      { name: "slug", label: "URL slug", type: "text", half: true },
      { name: "category", label: "Category", type: "select", options: [
        { value: "news", label: "News" },
        { value: "release", label: "Release" },
        { value: "events", label: "Events" },
        { value: "devotional", label: "Devotional" },
        { value: "press", label: "Press" },
      ], half: true },
      { name: "author", label: "Author", type: "text", half: true },
      { name: "excerpt", label: "Excerpt", type: "textarea" },
      { name: "content", label: "Article body", type: "rich" },
      { name: "coverUrl", label: "Cover image", type: "image" },
      { name: "sourceName", label: "Source name", type: "text", half: true },
      { name: "sourceUrl", label: "Source URL", type: "text", half: true },
      { name: "publishedAt", label: "Publish date", type: "date", half: true },
      { name: "tags", label: "Tags (JSON array)", type: "json" },
      { name: "seoTitle", label: "SEO title", type: "text" },
      { name: "seoDescription", label: "SEO description", type: "textarea" },
      { name: "featured", label: "Featured", type: "checkbox", half: true },
      publishedField,
    ],
  },
  comments: {
    key: "comments",
    label: "Comments",
    singular: "comment",
    table: comments,
    titleField: "authorName",
    columns: ["authorName", "postId", "status", "createdAt"],
    searchable: ["authorName", "body"],
    fields: [
      { name: "postId", label: "Article", type: "select", ref: "posts", refLabel: "title" },
      { name: "authorName", label: "Author", type: "text", half: true },
      { name: "email", label: "Email", type: "text", half: true },
      { name: "status", label: "Status", type: "select", options: [
        { value: "approved", label: "Approved" },
        { value: "pending", label: "Pending" },
        { value: "spam", label: "Spam" },
      ], half: true },
      { name: "parentId", label: "Parent comment ID (for replies)", type: "number", half: true },
      { name: "body", label: "Comment", type: "textarea" },
    ],
  },
  pages: {
    key: "pages",
    label: "Pages",
    singular: "page",
    table: pages,
    titleField: "title",
    columns: ["title", "slug", "published"],
    searchable: ["title", "slug"],
    fields: [
      { name: "title", label: "Title", type: "text", half: true },
      { name: "slug", label: "Slug", type: "text", half: true },
      { name: "content", label: "Content", type: "rich" },
      { name: "seoTitle", label: "SEO title", type: "text" },
      { name: "seoDescription", label: "SEO description", type: "textarea" },
      publishedField,
    ],
  },
  media: {
    key: "media",
    label: "File Manager",
    singular: "file",
    table: media,
    titleField: "title",
    columns: ["title", "type", "category", "source", "publishedAt"],
    searchable: ["title", "category", "source"],
    fields: [
      { name: "title", label: "Title", type: "text", half: true },
      { name: "type", label: "Type", type: "select", options: [
        { value: "image", label: "Image" },
        { value: "video", label: "Video" },
        { value: "audio", label: "Audio" },
        { value: "document", label: "Document" },
      ], half: true },
      { name: "category", label: "Category", type: "text", half: true },
      { name: "source", label: "Source", type: "select", options: [
        { value: "upload", label: "Upload" },
        { value: "youtube", label: "YouTube sync" },
        { value: "instagram", label: "Instagram sync" },
        { value: "facebook", label: "Facebook sync" },
        { value: "x", label: "X sync" },
      ], half: true },
      { name: "url", label: "File URL", type: "text" },
      { name: "thumbnailUrl", label: "Thumbnail URL", type: "image" },
      { name: "externalId", label: "External ID", type: "text", half: true },
      { name: "externalUrl", label: "External URL", type: "text", half: true },
      { name: "mimeType", label: "MIME type", type: "text", half: true },
      { name: "publishedAt", label: "Published date", type: "date", half: true },
      publishedField,
    ],
  },
  socialLinks: {
    key: "socialLinks",
    label: "Social Links",
    singular: "link",
    table: socialLinks,
    titleField: "label",
    columns: ["platform", "label", "url", "enabled"],
    searchable: ["platform", "label"],
    fields: [
      { name: "platform", label: "Platform", type: "select", options: [
        { value: "instagram", label: "Instagram" },
        { value: "youtube", label: "YouTube" },
        { value: "facebook", label: "Facebook" },
        { value: "x", label: "X" },
        { value: "apple", label: "Apple Music" },
        { value: "shazam", label: "Shazam" },
        { value: "afrocharts", label: "Afrocharts" },
      ], half: true },
      { name: "label", label: "Label", type: "text", half: true },
      { name: "url", label: "URL", type: "text" },
      { name: "sortOrder", label: "Sort order", type: "number", half: true },
      { name: "enabled", label: "Enabled", type: "checkbox", half: true },
    ],
  },
  subscribers: {
    key: "subscribers",
    label: "Subscribers",
    singular: "subscriber",
    table: subscribers,
    titleField: "email",
    columns: ["email", "name", "status", "source", "createdAt"],
    searchable: ["email", "name"],
    fields: [
      { name: "email", label: "Email", type: "text", half: true },
      { name: "name", label: "Name", type: "text", half: true },
      { name: "status", label: "Status", type: "select", options: [
        { value: "active", label: "Active" },
        { value: "unsubscribed", label: "Unsubscribed" },
      ], half: true },
      { name: "source", label: "Source", type: "text", half: true },
    ],
  },
  newsletters: {
    key: "newsletters",
    label: "Newsletters",
    singular: "newsletter",
    table: newsletters,
    titleField: "subject",
    columns: ["subject", "status", "recipientsCount", "sentAt"],
    searchable: ["subject"],
    fields: [
      { name: "subject", label: "Subject line", type: "text" },
      { name: "preheader", label: "Preheader", type: "text" },
      { name: "body", label: "Email body", type: "rich" },
      { name: "status", label: "Status", type: "select", options: [
        { value: "draft", label: "Draft (sends on schedule)" },
        { value: "sent", label: "Sent" },
      ], half: true },
      { name: "recipientsCount", label: "Recipients", type: "readonly", half: true },
    ],
  },
  contactMessages: {
    key: "contactMessages",
    label: "Contact Messages",
    singular: "message",
    table: contactMessages,
    titleField: "subject",
    columns: ["name", "subject", "status", "createdAt"],
    searchable: ["name", "subject", "message"],
    fields: [
      { name: "name", label: "Name", type: "text", half: true },
      { name: "email", label: "Email", type: "text", half: true },
      { name: "subject", label: "Subject", type: "text", half: true },
      { name: "status", label: "Status", type: "select", options: [
        { value: "new", label: "New" },
        { value: "replied", label: "Replied" },
        { value: "archived", label: "Archived" },
      ], half: true },
      { name: "message", label: "Message", type: "textarea" },
    ],
  },
  admins: {
    key: "admins",
    label: "Admin Users",
    singular: "admin",
    table: admins,
    titleField: "username",
    columns: ["username", "email", "role", "lastLoginAt"],
    searchable: ["username", "email"],
    fields: [
      { name: "username", label: "Username", type: "text", half: true },
      { name: "email", label: "Email", type: "text", half: true },
      { name: "role", label: "Role", type: "select", options: [
        { value: "admin", label: "Admin" },
        { value: "superadmin", label: "Super admin" },
      ], half: true },
    ],
  },
  settings: {
    key: "settings",
    label: "Site Settings",
    singular: "setting",
    table: settings,
    titleField: "key",
    columns: ["key"],
    searchable: ["key"],
    fields: [
      { name: "key", label: "Key", type: "readonly", half: true },
      { name: "value", label: "Value (JSON)", type: "json" },
    ],
  },
  emailLogs: {
    key: "emailLogs",
    label: "Email Log",
    singular: "log",
    table: emailLogs,
    titleField: "subject",
    columns: ["to", "subject", "kind", "status"],
    readOnly: true,
    fields: [
      { name: "to", label: "To", type: "readonly", half: true },
      { name: "subject", label: "Subject", type: "readonly", half: true },
      { name: "kind", label: "Kind", type: "readonly", half: true },
      { name: "status", label: "Status", type: "readonly", half: true },
    ],
  },
};

export const NAV_GROUPS: Array<{ label: string; items: string[] }> = [
  { label: "Content", items: ["events", "ticketTypes", "organizers", "categories", "posts", "pages"] },
  { label: "Sales", items: ["orders", "tickets"] },
  { label: "Audience", items: ["subscribers", "newsletters", "comments", "contactMessages"] },
  { label: "Media", items: ["media", "emailLogs"] },
  { label: "System", items: ["socialLinks", "settings", "admins"] },
];