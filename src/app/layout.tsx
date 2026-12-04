import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { getAllSettings, defaultTheme, defaultSite } from "@/lib/settings";
import { RevealObserver } from "@/components/site/Motion";
import ServiceWorkerRegister from "@/components/site/ServiceWorkerRegister";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

export const dynamic = "force-dynamic";

async function loadTheme() {
  try {
    const all = await getAllSettings();
    return {
      theme: { ...defaultTheme, ...(all.theme ?? {}) },
      site: { ...defaultSite, ...(all.site ?? {}) },
      seo: all.seo ?? {},
    };
  } catch {
    return { theme: defaultTheme, site: defaultSite, seo: {} as Record<string, any> };
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { seo, site } = await loadTheme();
  const title = seo.defaultTitle || `${site.siteName} - Jado Sinza & Esther`;
  return {
    metadataBase: new URL(process.env.SITE_URL || "https://guratike-online.vercel.app"),
    title: { default: title, template: seo.titleTemplate || "%s - GURATIKE" },
    description: seo.defaultDescription || site.tagline,
    keywords: seo.keywords ?? ["Jado Sinza", "Rwandan gospel", "GURATIKE"],
    authors: [{ name: site.siteName }],
    creator: site.siteName,
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: site.siteName,
      title,
      description: seo.defaultDescription,
      images: [
        {
          url: seo.ogImage || "/images/hero-stage.jpg",
          width: 1536,
          height: 1024,
          alt: site.siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: seo.twitterHandle || "@JadoSinza",
      title,
      description: seo.defaultDescription,
    },
    robots: { index: true, follow: true },
    alternates: { canonical: "/" },

    // PWA: app/manifest.ts is served at /manifest.webmanifest
    // (use "/manifest.json" only if the file lives at public/manifest.json)
    manifest: "/manifest.webmanifest",
    applicationName: "GURATIKE",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
    },
    icons: {
      icon: [
        { url: "/appstore-images/ios/32.png", sizes: "32x32", type: "image/png" },
        { url: "/appstore-images/ios/16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: [
        { url: "/appstore-images/ios/180.png", sizes: "180x180" },
        { url: "/appstore-images/ios/152.png", sizes: "152x152" },
        { url: "/appstore-images/ios/167.png", sizes: "167x167" },
      ],
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#131010" },
    { media: "(prefers-color-scheme: light)", color: "#F3EDE7" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { theme, site } = await loadTheme();

  const vars = {
    "--primary": theme.primary,
    "--primary-dark": theme.primaryDark,
    "--accent": theme.accent,
    "--ink": theme.ink,
    "--bone": theme.bone,
    "--radius": `${theme.radius ?? 18}px`,
  } as React.CSSProperties;

  const defaultMode = theme.defaultMode === "light" ? "light" : "dark";

  // Runs before hydration so the saved light/dark mode is applied with no flash.
  const themeInit = `try{var m=localStorage.getItem('sinza-mode')||'${defaultMode}';document.documentElement.classList.add(m);document.documentElement.classList.remove(m==='dark'?'light':'dark');}catch(e){}`;

  return (
    <ClerkProvider>
      <html
        lang={site.defaultLanguage || "en"}
        className={defaultMode}
        style={vars}
        suppressHydrationWarning
      >
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Space+Grotesk:wght@400;500;600;700&display=swap"
            rel="stylesheet"
          />
          <meta name="apple-mobile-web-app-title" content="GURATIKE" />
        </head>
        <body className="antialiased">
          <Script
            id="theme-init"
            // strategy="beforeInteractive"
            dangerouslySetInnerHTML={{ __html: themeInit }}
          />
          <RevealObserver />
          <ServiceWorkerRegister />
          {children}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                name: site.siteName,
                url: process.env.SITE_URL || "https://guratike-online.vercel.app",
                logo: "/images/album-inkuru.jpg",
                description: site.tagline,
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Kigali",
                  addressCountry: "RW",
                },
                sameAs: [
                  "https://www.instagram.com/jadosinza/?hl=en",
                  "https://www.youtube.com/@jadosinza14",
                  "https://web.facebook.com/SinzaJado/",
                  "https://x.com/JadoSinza",
                ],
              }),
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}