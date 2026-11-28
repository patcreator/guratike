import { clerkClient } from "@clerk/nextjs/server";
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "@/db";
import { clerkAccounts } from "@/db/schema";
import { syncClerkUser } from "@/lib/auth/sync-user";

export async function POST(req: NextRequest) {
  try {
    const evt = await verifyWebhook(req);

    if (evt.type === "user.created" || evt.type === "user.updated") {
      const client = await clerkClient();
      const cu = await client.users.getUser(evt.data.id);
      await syncClerkUser(cu);
    }

    if (evt.type === "user.deleted" && evt.data.id) {
      // Only unlink. The `users` row is never deleted.
      await db.delete(clerkAccounts).where(eq(clerkAccounts.clerkUserId, evt.data.id));
    }

    return new Response("ok", { status: 200 });
  } catch {
    return new Response("Invalid webhook", { status: 400 });
  }
}