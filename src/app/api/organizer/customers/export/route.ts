import { NextResponse, type NextRequest } from "next/server";
import { requireOrganizer } from "@/lib/auth/organizer";
import { getCustomersForExport } from "@/lib/organizer/customers-list";
import { rateLimit } from "@/lib/rate-limit";

// Quote values, and defuse spreadsheet formulas (=, +, -, @) in customer-supplied text
function cell(v: string | number | null) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: NextRequest) {
  const { organizer, clerkUserId } = await requireOrganizer();
  if (!rateLimit(`customers-export:${clerkUserId}`, 5, 60_000)) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  const rows = await getCustomersForExport(organizer.id, req.nextUrl.searchParams.get("q") ?? "");
  const lines = [
    ["Email", "Phone", "Orders", "First order"].join(","),
    ...rows.map((r) => [cell(r.email), cell(r.phone), cell(r.orders), cell(r.joinedAt.toISOString())].join(",")),
  ];

  return new NextResponse("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="customers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}