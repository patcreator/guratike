import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { requireOrganizer } from "@/lib/auth/organizer";
import { getT } from "@/lib/i18n/server";
import { ROUTE_PERMISSION } from "@/lib/organizer/permissions";
import { NAV } from "../_components/nav";

export default async function ForbiddenPage() {
  const { t } = await getT();
  const { permissions } = await requireOrganizer();
  const first = NAV.find((n) => {
    const p = ROUTE_PERMISSION[n.href];
    return p && (permissions as string[]).includes(p);
  });

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-10 text-center">
      <ShieldAlert className="mx-auto size-10 text-accent" />
      <h1 className="mt-4 text-lg font-semibold">{t("forb.title")}</h1>
      <p className="mt-1 text-sm text-muted">{t("forb.desc")}</p>
      {first && (
        <Link href={first.href} className="mt-5 inline-block text-sm text-accent hover:underline">
          {t("forb.go")}
        </Link>
      )}
    </div>
  );
}