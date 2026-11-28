import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { R2_BUCKET, R2_PUBLIC_URL, r2 } from "@/lib/r2";
import { rateLimit } from "@/lib/rate-limit";

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png" };
const MAX = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!rateLimit(`upload:${userId}`, 20, 60_000)) return NextResponse.json({ error: "err.rate" }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { contentType?: string; size?: number } | null;
  const ext = body?.contentType ? EXT[body.contentType] : undefined;
  const size = Number(body?.size);
  if (!ext || !Number.isFinite(size) || size <= 0 || size > MAX) {
    return NextResponse.json({ error: "err.image" }, { status: 400 });
  }

  const key = `events/${userId}/${crypto.randomUUID()}.${ext}`;
  const uploadUrl = await getSignedUrl(
    r2,
    new PutObjectCommand({ Bucket: R2_BUCKET, Key: key, ContentType: body!.contentType }),
    { expiresIn: 300 },
  );
  return NextResponse.json({ uploadUrl, publicUrl: `${R2_PUBLIC_URL}/${key}` });
}