import { I18nProvider } from "@/lib/i18n/provider";
import { getPrefs } from "@/lib/i18n/server";

export default async function OrganizerRoot({ children }: { children: React.ReactNode }) {
  const { locale, theme } = await getPrefs();
  return (
    <div data-theme={theme} className="min-h-screen bg-bg text-fg">
      <I18nProvider locale={locale} theme={theme}>
        {children}
      </I18nProvider>
    </div>
  );
}