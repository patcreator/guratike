import { auth, currentUser } from "@clerk/nextjs/server";
import { asc, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import {
  clerkAccounts,
  organizerMemberRoles,
  organizerMembers,
  organizerRoles,
  organizers,
  users,
} from "@/db/schema";
import { PERMISSIONS, sanitizePermissions, type Permission } from "@/lib/organizer/permissions";
import { syncClerkUser } from "./sync-user";

export const ORG_COOKIE = "organizer_id";

type Organizer = typeof organizers.$inferSelect;
export type OrgOption = { organizer: Organizer; owner: boolean; memberId: number | null };

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "organizer";
}

async function createOrganizerFor(user: typeof users.$inferSelect): Promise<Organizer> {
  const base = slugify(user.name);
  for (let i = 0; i < 5; i++) {
    const username = i === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
    const [created] = await db
      .insert(organizers)
      .values({ ownerUserId: user.id, username, name: user.name })
      .onConflictDoNothing({ target: organizers.username })
      .returning();
    if (created) return created;
    const [raced] = await db.select().from(organizers).where(eq(organizers.ownerUserId, user.id)).limit(1);
    if (raced) return raced;
  }
  throw new Error("Could not create organizer profile");
}

/** Signed in + synced to `users`. Does NOT create an organizer (used by the invite page). */
export const requireUser = cache(async () => {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) redirect("/organizer/login");

  const [row] = await db
    .select({ user: users })
    .from(clerkAccounts)
    .innerJoin(users, eq(users.id, clerkAccounts.userId))
    .where(eq(clerkAccounts.clerkUserId, clerkUserId))
    .limit(1);

  let user = row?.user;
  if (!user) {
    const cu = await currentUser();
    if (!cu) redirect("/organizer/login");
    user = await syncClerkUser(cu);
  }
  return { clerkUserId, user };
});

/** Every organization this user owns or belongs to. */
export async function listOrgs(userId: number): Promise<OrgOption[]> {
  const owned = await db
    .select()
    .from(organizers)
    .where(eq(organizers.ownerUserId, userId))
    .orderBy(asc(organizers.id));
  const member = await db
    .select({ organizer: organizers, memberId: organizerMembers.id })
    .from(organizerMembers)
    .innerJoin(organizers, eq(organizers.id, organizerMembers.organizerId))
    .where(eq(organizerMembers.userId, userId))
    .orderBy(asc(organizerMembers.id));

  const out: OrgOption[] = owned.map((organizer) => ({ organizer, owner: true, memberId: null }));
  const seen = new Set(owned.map((o) => o.id));
  for (const m of member) {
    if (!seen.has(m.organizer.id)) out.push({ organizer: m.organizer, owner: false, memberId: m.memberId });
  }
  return out;
}

const resolve = cache(async () => {
  const { clerkUserId, user } = await requireUser();

  let orgs = await listOrgs(user.id);
  if (orgs.length === 0) {
    // First visit: create the user's own organizer (auto-approved)
    orgs = [{ organizer: await createOrganizerFor(user), owner: true, memberId: null }];
  }

  const wanted = Number((await cookies()).get(ORG_COOKIE)?.value);
  const active = orgs.find((o) => o.organizer.id === wanted) ?? orgs[0];

  let permissions: Permission[] = [...PERMISSIONS];
  let roleNames: string[] = [];
  if (!active.owner) {
    const rows = await db
      .select({ name: organizerRoles.name, permissions: organizerRoles.permissions })
      .from(organizerMemberRoles)
      .innerJoin(organizerRoles, eq(organizerRoles.id, organizerMemberRoles.roleId))
      .where(eq(organizerMemberRoles.memberId, active.memberId!));
    permissions = [...new Set(rows.flatMap((r) => sanitizePermissions(r.permissions)))];
    roleNames = rows.map((r) => r.name);
  }

  return {
    clerkUserId,
    user,
    organizer: active.organizer,
    isOwner: active.owner,
    permissions,
    roleNames,
    orgs,
    can: (p: Permission) => permissions.includes(p),
  };
});

/** Use in every organizer page, action and route. Pass a permission to restrict it. */
export async function requireOrganizer(permission?: Permission) {
  const ctx = await resolve();
  if (permission && !ctx.can(permission)) redirect("/organizer/forbidden");
  return ctx;
}