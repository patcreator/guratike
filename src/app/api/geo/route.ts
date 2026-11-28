import { auth } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

const PHOTON = "https://photon.komoot.io";
// Photon asks for an identifying User-Agent. Put a real contact here.
const UA = "Guratike/1.0 (contact: support@yourdomain.com)";

type Feature = { geometry: { coordinates: [number, number] }; properties: Record<string, string | undefined> };

function toPlace(f: Feature) {
  const p = f.properties;
  const [lon, lat] = f.geometry.coordinates;
  const street = [p.housenumber, p.street].filter(Boolean).join(" ");
  const area = p.district ?? p.locality ?? "";
  const city = p.city ?? p.county ?? p.state ?? "";
  const venue = p.name || street || city;
  return {
    label: [venue, area || city, p.country].filter(Boolean).join(", "),
    venue,
    address: [street, area].filter(Boolean).join(", "),
    city,
    country: p.country ?? "",
    lat,
    lon,
  };
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ results: [] }, { status: 401 });
  if (!rateLimit(`geo:${userId}`, 60, 60_000)) return NextResponse.json({ results: [] }, { status: 429 });

  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim();
  let url: string;

  if (q) {
    if (q.length < 3 || q.length > 120) return NextResponse.json({ results: [] });
    // lat/lon only bias results toward Kigali, they don't restrict them
    url = `${PHOTON}/api/?q=${encodeURIComponent(q)}&limit=6&lat=-1.9441&lon=30.0619`;
  } else if (sp.has("lat") && sp.has("lon") && Number.isFinite(Number(sp.get("lat"))) && Number.isFinite(Number(sp.get("lon")))) {
    url = `${PHOTON}/reverse?lat=${Number(sp.get("lat"))}&lon=${Number(sp.get("lon"))}`;
  } else {
    return NextResponse.json({ results: [] }, { status: 400 });
  }

  try {
    const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return NextResponse.json({ results: [] });
    const j = (await r.json()) as { features?: Feature[] };
    return NextResponse.json({ results: (j.features ?? []).map(toPlace) });
  } catch {
    return NextResponse.json({ results: [] });
  }
}