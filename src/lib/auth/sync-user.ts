import type { User } from "@clerk/nextjs/server";
import { and, eq, ne, or } from "drizzle-orm";
import { db } from "@/db";
import { clerkAccounts, users } from "@/db/schema";

async function findUserByContact(email: string | null, phone: string | null) {
  if (!email && !phone) return null;
  const [row] = await db
    .select()
    .from(users)
    .where(
      or(
        email ? eq(users.email, email) : undefined,
        phone ? eq(users.phone, phone) : undefined,
      ),
    )
    .limit(1);
  return row ?? null;
}

/** Idempotent. Safe to call from webhook AND from page requests. */
export async function syncClerkUser(cu: User) {
  const email = cu.primaryEmailAddress?.emailAddress?.toLowerCase() || null;
  const phone = cu.primaryPhoneNumber?.phoneNumber || null;
  const name =
    cu.fullName?.trim() ||
    [cu.firstName, cu.lastName].filter(Boolean).join(" ") ||
    cu.username ||
    email?.split("@")[0] ||
    "User";

  const [linked] = await db
    .select()
    .from(clerkAccounts)
    .where(eq(clerkAccounts.clerkUserId, cu.id))
    .limit(1);

  let userId = linked?.userId;

  if (!userId) {
    // Reuse an existing row (e.g. a guest customer with the same email/phone)
    let local = await findUserByContact(email, phone);
    if (!local) {
      const [created] = await db
        .insert(users)
        .values({ name, email, phone, passwordHash: null })
        .onConflictDoNothing()
        .returning();
      local = created ?? (await findUserByContact(email, phone));
    }
    if (!local) throw new Error("Could not create local user");
    userId = local.id;
  }

  const snapshot = {
    email,
    phone,
    firstName: cu.firstName || null,
    lastName: cu.lastName || null,
    fullName: name,
    username: cu.username || null,
    imageUrl: cu.imageUrl || null,
    provider: cu.externalAccounts[0]?.provider ?? "email",
    externalAccounts: cu.externalAccounts.map((a) => ({
      provider: a.provider,
      externalId: a.externalId,
      email: a.emailAddress,
      imageUrl: a.imageUrl,
    })),
    lastSignInAt: cu.lastSignInAt ? new Date(cu.lastSignInAt) : null,
  };

  try {
    // clerk_accounts.user_id is UNIQUE. If this local user is already linked to a
    // different (old) Clerk ID, remove that stale link so the new one can take over.
    await db
      .delete(clerkAccounts)
      .where(and(eq(clerkAccounts.userId, userId), ne(clerkAccounts.clerkUserId, cu.id)));

    await db
      .insert(clerkAccounts)
      .values({ clerkUserId: cu.id, userId, ...snapshot })
      .onConflictDoUpdate({
        target: clerkAccounts.clerkUserId,
        set: { ...snapshot, updatedAt: new Date() },
      });
  } catch (e: any) {
    // Drizzle hides the real Postgres error inside `cause`
    console.error("clerk_accounts sync failed:", {
      code: e?.cause?.code ?? e?.code,
      message: e?.cause?.message ?? e?.message,
      detail: e?.cause?.detail,
      constraint: e?.cause?.constraint,
    });
    throw e;
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return user;
}