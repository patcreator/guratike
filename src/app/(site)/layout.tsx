import { SiteHeader } from "@/components/site/SiteHeader";
import { Footer } from "@/components/site/Footer";
import type { Social } from "@/components/site/Nav";
import { getSite } from "@/lib/queries";
import { defaultSite, defaultTheme } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const data = await getSite().catch(() => ({
    site: defaultSite as Record<string, any>,
    theme: defaultTheme as Record<string, any>,
    seo: {},
    payments: {},
    schedule: {},
    socials: [] as Social[],
  }));

  return (
    <div className="relative min-h-screen">
      <SiteHeader
        allowModeSwitch={data.theme?.allowModeSwitch !== false}
        showNews={data.site?.showNews !== false}
      />
      <main>{children}</main>
      <Footer site={data.site} socials={data.socials as Social[]} />
    </div>
  );
}