import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
};

/* ------------------------------------------------------------------ */
/* Auth + settings                                                     */
/* ------------------------------------------------------------------ */

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 80 }).notNull().unique(),
  email: varchar("email", { length: 190 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("admin"),
  lastLoginAt: timestamp("last_login_at"),
  ...timestamps,
});

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 120 }).notNull().unique(),
  value: jsonb("value").notNull(),
  ...timestamps,
});

/* ------------------------------------------------------------------ */
/* Customers                                                           */
/* ------------------------------------------------------------------ */

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 190 }).notNull(),
  email: varchar("email", { length: 190 }).unique(),
  phone: varchar("phone", { length: 60 }).unique(),
  passwordHash: text("password_hash"),
  ...timestamps,
});

/* ------------------------------------------------------------------ */
/* Organizers + follows                                                */
/* ------------------------------------------------------------------ */

export const organizers = pgTable("organizers", {
  id: serial("id").primaryKey(),
  ownerUserId: integer("owner_user_id").references(() => users.id, { onDelete: "set null" }),
  username: varchar("username", { length: 60 }).notNull().unique(), // used in /organizers/[username]
  name: varchar("name", { length: 190 }).notNull(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"), // profile picture
  coverUrl: text("cover_url"), // background picture
  verified: boolean("verified").notNull().default(false),
  followersCount: integer("followers_count").notNull().default(0),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

export const follows = pgTable(
  "follows",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    organizerId: integer("organizer_id")
      .notNull()
      .references(() => organizers.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [unique("follows_user_organizer_unique").on(t.userId, t.organizerId)],
);

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  icon: varchar("icon", { length: 40 }),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

/* ------------------------------------------------------------------ */
/* Events (was concerts) + tickets                                     */
/* ------------------------------------------------------------------ */

export const events = pgTable(
  "events",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 190 }).notNull(),
    slug: varchar("slug", { length: 190 }).notNull().unique(),
    tagline: text("tagline"),
    description: text("description"),

    // Relations. Both nullable for now so the generic admin forms keep working.
    // Make organizerId notNull once the admin has an organizer picker.
    organizerId: integer("organizer_id").references(() => organizers.id, { onDelete: "set null" }),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
    tags: jsonb("tags").notNull().default([]),

    // USSD: attendees dial *<SHORTCODE>*<ussdCode>#
    // Generated when the event is created. Make notNull once generation is in place.
    ussdCode: varchar("ussd_code", { length: 12 }).unique(),

    // Location + map
    venue: varchar("venue", { length: 190 }).notNull(),
    address: text("address"),
    city: varchar("city", { length: 120 }).notNull().default("Kigali"),
    country: varchar("country", { length: 120 }).notNull().default("Rwanda"),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),

    startsAt: timestamp("starts_at").notNull(),
    endsAt: timestamp("ends_at"),
    doorsAt: timestamp("doors_at"),
    status: varchar("status", { length: 20 }).notNull().default("upcoming"),
    coverUrl: text("cover_url"),
    gallery: jsonb("gallery").notNull().default([]),
    videos: jsonb("videos").notNull().default([]),
    streamUrl: text("stream_url"),

    featured: boolean("featured").notNull().default(false), // shown on the home page
    featuredOrder: integer("featured_order").notNull().default(0),
    published: boolean("published").notNull().default(true),
    ...timestamps,
  },
  (t) => [
    index("events_starts_at_idx").on(t.startsAt),
    index("events_organizer_idx").on(t.organizerId),
    index("events_category_idx").on(t.categoryId),
  ],
);

export const ticketTypes = pgTable("ticket_types", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description"),
  price: numeric("price", { precision: 12, scale: 2 }).notNull().default("0"),
  currency: varchar("currency", { length: 8 }).notNull().default("RWF"),
  quantityTotal: integer("quantity_total").notNull().default(100),
  quantitySold: integer("quantity_sold").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  ref: varchar("ref", { length: 40 }).notNull().unique(),
  type: varchar("type", { length: 20 }).notNull().default("ticket"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  customerName: varchar("customer_name", { length: 190 }).notNull(),
  email: varchar("email", { length: 190 }).notNull(),
  phone: varchar("phone", { length: 60 }),
  items: jsonb("items").notNull().default([]),
  subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull().default("0"),
  fees: numeric("fees", { precision: 12, scale: 2 }).notNull().default("0"),
  total: numeric("total", { precision: 12, scale: 2 }).notNull().default("0"),
  currency: varchar("currency", { length: 8 }).notNull().default("RWF"),
  paymentMethod: varchar("payment_method", { length: 40 }),
  paymentRef: varchar("payment_ref", { length: 120 }),
  notes: text("notes"),
  failureReason: text("failure_reason"),
  // Kept as varchar so the existing checkout code keeps compiling.
  // Switch to integer referencing users.id when customer login is added.
  eventId: integer("event_id").references(() => events.id, {onDelete: "set null",}),
  userId: varchar("user_id", { length: 120 }),
  ...timestamps,
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  eventId: integer("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  ticketTypeId: integer("ticket_type_id").references(() => ticketTypes.id, {
    onDelete: "set null",
  }),
  tierName: varchar("tier_name", { length: 120 }).notNull(),
  holderName: varchar("holder_name", { length: 190 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("valid"), // valid | used | void
  checkedInAt: timestamp("checked_in_at"),
  ...timestamps,
});

/* ------------------------------------------------------------------ */
/* Content: news, pages, comments                                      */
/* ------------------------------------------------------------------ */

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 190 }).notNull(),
  slug: varchar("slug", { length: 190 }).notNull().unique(),
  category: varchar("category", { length: 60 }).notNull().default("news"),
  excerpt: text("excerpt"),
  content: text("content").notNull().default(""),
  coverUrl: text("cover_url"),
  sourceUrl: text("source_url"),
  sourceName: varchar("source_name", { length: 190 }),
  author: varchar("author", { length: 120 }).notNull().default("GURATIKE"),
  tags: jsonb("tags").notNull().default([]),
  seoTitle: varchar("seo_title", { length: 190 }),
  seoDescription: text("seo_description"),
  views: integer("views").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  publishedAt: timestamp("published_at").notNull().defaultNow(),
  ...timestamps,
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id")
    .notNull()
    .references(() => posts.id, { onDelete: "cascade" }),
  parentId: integer("parent_id"),
  authorName: varchar("author_name", { length: 120 }).notNull(),
  email: varchar("email", { length: 190 }),
  body: text("body").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("approved"),
  ...timestamps,
});

export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  title: varchar("title", { length: 190 }).notNull(),
  content: text("content").notNull().default(""),
  seoTitle: varchar("seo_title", { length: 190 }),
  seoDescription: text("seo_description"),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 190 }).notNull(),
  email: varchar("email", { length: 190 }).notNull(),
  subject: varchar("subject", { length: 190 }),
  message: text("message").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("new"),
  ...timestamps,
});

/* ------------------------------------------------------------------ */
/* Media library + social links                                        */
/* ------------------------------------------------------------------ */

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 190 }).notNull(),
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  type: varchar("type", { length: 20 }).notNull().default("image"),
  category: varchar("category", { length: 60 }).notNull().default("general"),
  source: varchar("source", { length: 30 }).notNull().default("upload"),
  externalId: varchar("external_id", { length: 120 }),
  externalUrl: text("external_url"),
  sizeBytes: integer("size_bytes"),
  mimeType: varchar("mime_type", { length: 120 }),
  publishedAt: timestamp("published_at"),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

export const socialLinks = pgTable("social_links", {
  id: serial("id").primaryKey(),
  platform: varchar("platform", { length: 40 }).notNull(),
  label: varchar("label", { length: 120 }).notNull(),
  url: text("url").notNull(),
  icon: varchar("icon", { length: 40 }),
  sortOrder: integer("sort_order").notNull().default(0),
  enabled: boolean("enabled").notNull().default(true),
  ...timestamps,
});

/* ------------------------------------------------------------------ */
/* Newsletter                                                          */
/* ------------------------------------------------------------------ */

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 190 }).notNull().unique(),
  name: varchar("name", { length: 120 }),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  source: varchar("source", { length: 40 }).notNull().default("site"),
  ...timestamps,
});

export const newsletters = pgTable("newsletters", {
  id: serial("id").primaryKey(),
  subject: varchar("subject", { length: 190 }).notNull(),
  preheader: varchar("preheader", { length: 190 }),
  body: text("body").notNull().default(""),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  sentAt: timestamp("sent_at"),
  recipientsCount: integer("recipients_count").notNull().default(0),
  ...timestamps,
});

export const newsletterSends = pgTable("newsletter_sends", {
  id: serial("id").primaryKey(),
  newsletterId: integer("newsletter_id").references(() => newsletters.id, {
    onDelete: "cascade",
  }),
  subscriberId: integer("subscriber_id").references(() => subscribers.id, {
    onDelete: "cascade",
  }),
  email: varchar("email", { length: 190 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("sent"),
  ...timestamps,
});

export const emailLogs = pgTable("email_logs", {
  id: serial("id").primaryKey(),
  to: varchar("to", { length: 190 }).notNull(),
  subject: varchar("subject", { length: 190 }).notNull(),
  kind: varchar("kind", { length: 40 }).notNull().default("transactional"),
  status: varchar("status", { length: 20 }).notNull().default("sent"),
  providerId: varchar("provider_id", { length: 120 }),
  ...timestamps,
});

/* ------------------------------------------------------------------ */
/* Clerk link (SSO data lives here, `users` stays untouched)           */
/* ------------------------------------------------------------------ */

export const clerkAccounts = pgTable(
  "clerk_accounts",
  {
    id: serial("id").primaryKey(),
    clerkUserId: varchar("clerk_user_id", { length: 64 }).notNull().unique(),
    userId: integer("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 190 }),
    phone: varchar("phone", { length: 60 }),
    firstName: varchar("first_name", { length: 120 }),
    lastName: varchar("last_name", { length: 120 }),
    fullName: varchar("full_name", { length: 190 }),
    username: varchar("username", { length: 120 }),
    imageUrl: text("image_url"), // Google profile picture etc.
    provider: varchar("provider", { length: 40 }).notNull().default("email"),
    externalAccounts: jsonb("external_accounts").notNull().default([]),
    lastSignInAt: timestamp("last_sign_in_at"),
    ...timestamps,
  },
  (t) => [index("clerk_accounts_user_idx").on(t.userId)],
);

/* Extra ticket settings (separate table, ticket_types stays untouched) */
export const ticketTypeOptions = pgTable("ticket_type_options", {
  id: serial("id").primaryKey(),
  ticketTypeId: integer("ticket_type_id")
    .notNull()
    .unique()
    .references(() => ticketTypes.id, { onDelete: "cascade" }),
  kind: varchar("kind", { length: 20 }).notNull().default("non_consumable"), // consumable | non_consumable
  expiresAt: timestamp("expires_at"),
  groupSize: integer("group_size"),
  ...timestamps,
});

/* ------------------------------------------------------------------ */
/* Organizer withdrawals                                               */
/* ------------------------------------------------------------------ */

export const withdrawals = pgTable(
  "withdrawals",
  {
    id: serial("id").primaryKey(),

    ref: varchar("ref", { length: 40 }).notNull().unique(),

    organizerId: integer("organizer_id")
      .notNull()
      .references(() => organizers.id, { onDelete: "cascade" }),

    amount: numeric("amount", {
      precision: 12,
      scale: 2,
    }).notNull(),

    currency: varchar("currency", { length: 8 })
      .notNull()
      .default("RWF"),

    phone: varchar("phone", { length: 60 }),

    email: varchar("email", { length: 190 }),

    method: varchar("method", { length: 40 }).notNull(),

    status: varchar("status", { length: 20 })
      .notNull()
      .default("pending"),

    provider: varchar("provider", { length: 40 }),

    providerRef: varchar("provider_ref", { length: 120 }),

    failureReason: text("failure_reason"),

    notes: text("notes"),

    requestedAt: timestamp("requested_at")
      .notNull()
      .defaultNow(),

    processedAt: timestamp("processed_at"),

    metadata: jsonb("metadata").notNull().default({}),

    ...timestamps,
  },
  (t) => [
    index("withdrawals_organizer_idx").on(t.organizerId),
    index("withdrawals_status_idx").on(t.status),
    index("withdrawals_requested_at_idx").on(t.requestedAt),
    index("withdrawals_provider_ref_idx").on(t.providerRef),
  ],
);

/* ------------------------------------------------------------------ */
/* Organizer team: roles, members, invites                              */
/* ------------------------------------------------------------------ */

export const organizerRoles = pgTable(
  "organizer_roles",
  {
    id: serial("id").primaryKey(),
    organizerId: integer("organizer_id")
      .notNull()
      .references(() => organizers.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    permissions: jsonb("permissions").notNull().default([]),
    ...timestamps,
  },
  (t) => [unique("organizer_roles_org_name_unique").on(t.organizerId, t.name)],
);

export const organizerMembers = pgTable(
  "organizer_members",
  {
    id: serial("id").primaryKey(),
    organizerId: integer("organizer_id")
      .notNull()
      .references(() => organizers.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [
    unique("organizer_members_org_user_unique").on(t.organizerId, t.userId),
    index("organizer_members_user_idx").on(t.userId),
  ],
);

export const organizerMemberRoles = pgTable(
  "organizer_member_roles",
  {
    id: serial("id").primaryKey(),
    memberId: integer("member_id")
      .notNull()
      .references(() => organizerMembers.id, { onDelete: "cascade" }),
    roleId: integer("role_id")
      .notNull()
      .references(() => organizerRoles.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [unique("organizer_member_roles_unique").on(t.memberId, t.roleId)],
);

export const organizerInvites = pgTable(
  "organizer_invites",
  {
    id: serial("id").primaryKey(),
    organizerId: integer("organizer_id")
      .notNull()
      .references(() => organizers.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 190 }).notNull(), // stored lowercase
    roleId: integer("role_id").references(() => organizerRoles.id, { onDelete: "set null" }),
    token: varchar("token", { length: 64 }).notNull().unique(),
    type: varchar("type", { length: 20 }).notNull().default("member"),
    status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | accepted | declined | revoked
    invitedByUserId: integer("invited_by_user_id").references(() => users.id, { onDelete: "set null" }),
    expiresAt: timestamp("expires_at").notNull(),
    respondedAt: timestamp("responded_at"),
    ...timestamps,
  },
  (t) => [index("organizer_invites_org_status_idx").on(t.organizerId, t.status)],
);