import Link from "next/link";
import { requireOrganizer } from "@/lib/auth/organizer";
import { getT } from "@/lib/i18n/server";

export default async function Welcome() {
  const { t } = await getT();
  const { user } = await requireOrganizer();
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">{t("common.welcome", { name: user.name })}</h1>
      <Link href="/organizer" className="text-accent underline">
        {t("common.goDashboard")}
      </Link>
    </div>
  );
}