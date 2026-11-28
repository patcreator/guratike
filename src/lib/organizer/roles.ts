import { eq } from "drizzle-orm";
import { db } from "@/db";
import { organizerRoles, settings } from "@/db/schema";
import { DEFAULT_ROLES } from "./permissions";

export async function ensureDefaultRoles(organizerId: number) {
  const key = `org_roles_seeded:${organizerId}`;
  const [flag] = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, key)).limit(1);
  if (flag) return;

  await db
    .insert(organizerRoles)
    .values(DEFAULT_ROLES.map((r) => ({ organizerId, name: r.name, permissions: r.permissions })))
    .onConflictDoNothing();
  await db.insert(settings).values({ key, value: true }).onConflictDoNothing();
}