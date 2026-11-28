"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { organizerMemberRoles, organizerRoles } from "@/db/schema";
import { requireOrganizer } from "@/lib/auth/organizer";
import { sanitizePermissions } from "@/lib/organizer/permissions";
import { rateLimit } from "@/lib/rate-limit";

export type RoleResult = { ok: true } | { ok: false; error: string };
const fail = (error: string): RoleResult => ({ ok: false, error });

export async function saveRole(input: unknown): Promise<RoleResult> {
  const ctx = await requireOrganizer();
  if (!ctx.can("MANAGE_ROLES")) return fail("rol.errDenied");
  if (!rateLimit(`role:${ctx.clerkUserId}`, 30, 60_000)) return fail("err.rate");

  const raw = (typeof input === "object" && input !== null ? input : {}) as {
    id?: unknown;
    name?: unknown;
    permissions?: unknown;
  };
  const name = typeof raw.name === "string" ? raw.name.trim().replace(/\s+/g, " ") : "";
  const permissions = sanitizePermissions(raw.permissions);
  const id = typeof raw.id === "number" && Number.isInteger(raw.id) ? raw.id : null;

  if (name.length < 2 || name.length > 60 || name.toLowerCase() === "owner") return fail("rol.errName");
  if (permissions.length === 0) return fail("rol.errPerms");
  // Nobody can hand out permissions they don't have themselves
  if (!ctx.isOwner && permissions.some((p) => !ctx.permissions.includes(p))) return fail("rol.errEscalate");

  const orgId = ctx.organizer.id;
  const [dup] = await db
    .select({ id: organizerRoles.id })
    .from(organizerRoles)
    .where(
      and(
        eq(organizerRoles.organizerId, orgId),
        sql`lower(${organizerRoles.name}) = ${name.toLowerCase()}`,
        id ? ne(organizerRoles.id, id) : undefined,
      ),
    )
    .limit(1);
  if (dup) return fail("rol.errDup");

  if (id) {
    const updated = await db
      .update(organizerRoles)
      .set({ name, permissions, updatedAt: new Date() })
      .where(and(eq(organizerRoles.id, id), eq(organizerRoles.organizerId, orgId)))
      .returning({ id: organizerRoles.id });
    if (updated.length === 0) return fail("rol.errNotFound");
  } else {
    await db.insert(organizerRoles).values({ organizerId: orgId, name, permissions });
  }

  revalidatePath("/organizer/roles");
  return { ok: true };
}

export async function deleteRole(roleId: unknown): Promise<RoleResult> {
  const ctx = await requireOrganizer();
  if (!ctx.can("MANAGE_ROLES")) return fail("rol.errDenied");
  if (!rateLimit(`role:${ctx.clerkUserId}`, 30, 60_000)) return fail("err.rate");

  const id = Number(roleId);
  if (!Number.isInteger(id)) return fail("rol.errNotFound");
  const orgId = ctx.organizer.id;

  const [role] = await db
    .select({ id: organizerRoles.id })
    .from(organizerRoles)
    .where(and(eq(organizerRoles.id, id), eq(organizerRoles.organizerId, orgId)))
    .limit(1);
  if (!role) return fail("rol.errNotFound");

  const [used] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(organizerMemberRoles)
    .where(eq(organizerMemberRoles.roleId, id));
  if (used.n > 0) return fail("rol.errInUse");

  await db.delete(organizerRoles).where(and(eq(organizerRoles.id, id), eq(organizerRoles.organizerId, orgId)));
  revalidatePath("/organizer/roles");
  return { ok: true };
}