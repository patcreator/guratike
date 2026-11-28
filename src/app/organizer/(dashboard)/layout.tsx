import { eq } from "drizzle-orm";
import { db } from "@/db";
import { clerkAccounts } from "@/db/schema";
import { requireOrganizer } from "@/lib/auth/organizer";
import { Shell } from "./_components/shell";

export default async function OrganizerLayout({ children }: { children: React.ReactNode }) {
  const { user, organizer } = await requireOrganizer();

  const [acc] = await db
    .select({ imageUrl: clerkAccounts.imageUrl })
    .from(clerkAccounts)
    .where(eq(clerkAccounts.userId, user.id))
    .limit(1);

  return (
    <Shell
      org={{ name: organizer.name, username: organizer.username }}
      imageUrl={organizer.avatarUrl ?? acc?.imageUrl ?? null}
    >
      {children}
    </Shell>
  );
}