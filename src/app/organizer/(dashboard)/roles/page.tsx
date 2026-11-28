import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { organizerRoles } from "@/db/schema";
import { requireOrganizer } from "@/lib/auth/organizer";
import { getT } from "@/lib/i18n/server";
import { sanitizePermissions } from "@/lib/organizer/permissions";
import { ensureDefaultRoles } from "@/lib/organizer/roles";
import { formatStamp } from "@/lib/stamp";
import { RolesManager } from "./_components/roles-manager";

export default async function RolesPage() {
  const { locale } = await getT();
  const { organizer } = await requireOrganizer("MANAGE_ROLES");
  await ensureDefaultRoles(organizer.id);

  const rows = await db
    .select()
    .from(organizerRoles)
    .where(eq(organizerRoles.organizerId, organizer.id))
    .orderBy(desc(organizerRoles.id));

  return (
    <RolesManager
      roles={rows.map((r) => ({
        id: r.id,
        name: r.name,
        permissions: sanitizePermissions(r.permissions),
        createdLabel: formatStamp(r.createdAt, locale),
        updatedLabel: formatStamp(r.updatedAt, locale),
      }))}
      owner={{ createdLabel: formatStamp(organizer.createdAt, locale), updatedLabel: formatStamp(organizer.updatedAt, locale) }}
    />
  );
}