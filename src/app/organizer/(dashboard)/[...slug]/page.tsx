import { getT } from "@/lib/i18n/server";

export default async function ComingSoon() {
  const { t } = await getT();
  return (
    <div className="rounded-2xl border border-line bg-surface p-10 text-center">
      <p className="text-lg font-semibold">{t("common.comingSoon")}</p>
      <p className="mt-1 text-sm text-muted">{t("common.comingSoonDesc")}</p>
    </div>
  );
}