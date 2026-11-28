import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Section = { heading: string; steps: string[] };
type Guide = { name: string; title: string; intro: string; sections: Section[]; downloadNote?: string };

const GUIDES = {
  ios: {
    name: "iPhone & iPad",
    title: "Install GURATIKE on iPhone and iPad",
    intro:
      "GURATIKE installs straight from your browser. No App Store needed, and it opens full screen like an app.",
    sections: [
      {
        heading: "Safari (recommended)",
        steps: [
          "Open GURATIKE in Safari.",
          "Tap the Share button (the square with an arrow).",
          "Scroll down and tap “Add to Home Screen”.",
          "Tap “Add”. The GURATIKE icon now appears on your Home Screen.",
        ],
      },
    ],
  },
  android: {
    name: "Android",
    title: "Install GURATIKE on Android",
    intro:
      "Install GURATIKE straight from your browser, or download the app file. It opens full screen and works like any other app.",
    sections: [
      {
        heading: "Chrome",
        steps: [
          "Open GURATIKE in Chrome.",
          "Tap the menu (three dots) at the top right.",
          "Tap “Install app” (or “Add to Home screen”).",
          "Tap “Install”. GURATIKE appears in your app drawer and Home screen.",
        ],
      },
      {
        heading: "Samsung Internet",
        steps: [
          "Open GURATIKE in Samsung Internet.",
          "Tap the menu (three lines) at the bottom.",
          "Tap “Add page to”, then “Home screen”.",
        ],
      },
    ],
    downloadNote:
      "If you install the APK file, Android may ask you to allow installs from your browser. This is normal for apps outside the Play Store.",
  },
  windows: {
    name: "Windows",
    title: "Install GURATIKE on Windows",
    intro:
      "Install GURATIKE from your browser in two clicks, or download the Windows app. It gets its own window, taskbar icon, and Start menu entry.",
    sections: [
      {
        heading: "Edge",
        steps: [
          "Open GURATIKE in Microsoft Edge.",
          "Click the install icon at the right end of the address bar, or open the menu (three dots) → Apps → “Install this site as an app”.",
          "Click “Install”.",
        ],
      },
      {
        heading: "Chrome",
        steps: [
          "Open GURATIKE in Chrome.",
          "Click the install icon at the right end of the address bar.",
          "Click “Install”.",
        ],
      },
    ],
    downloadNote:
      "Windows may show “Windows protected your PC” for the downloaded app. Click “More info”, then “Run anyway”. The browser install above has no warning.",
  },
  mac: {
    name: "Mac",
    title: "Install GURATIKE on Mac",
    intro:
      "Install GURATIKE from your browser, or download the Mac app. It gets its own window and Dock icon.",
    sections: [
      {
        heading: "Safari (macOS Sonoma or later)",
        steps: [
          "Open GURATIKE in Safari.",
          "In the menu bar choose File, then “Add to Dock…”.",
          "Click “Add”. GURATIKE now appears in your Dock and Launchpad.",
        ],
      },
      {
        heading: "Chrome or Edge",
        steps: [
          "Open GURATIKE.",
          "Click the install icon at the right end of the address bar.",
          "Click “Install”.",
        ],
      },
    ],
    downloadNote:
      "The downloaded Mac app is not from the App Store. The first time, right-click it and choose Open. On macOS 15 or later, open it once, then go to System Settings → Privacy & Security and click “Open Anyway”.",
  },
  linux: {
    name: "Linux & Chromebook",
    title: "Install GURATIKE on Linux or Chromebook",
    intro: "Install GURATIKE from a Chromium-based browser. It gets its own window and launcher icon.",
    sections: [
      {
        heading: "Chrome, Chromium, Edge, or Brave",
        steps: [
          "Open GURATIKE in the browser.",
          "Click the install icon at the right end of the address bar, or open the menu and choose “Install GURATIKE”.",
          "Click “Install”.",
        ],
      },
      {
        heading: "Firefox",
        steps: [
          "Desktop Firefox cannot install web apps. Use a Chromium-based browser above, or just keep GURATIKE as a bookmark.",
        ],
      },
    ],
  },
} satisfies Record<string, Guide>;

type Platform = keyof typeof GUIDES;

// Add a real file link to show a download button on that platform's page.
// Leave a platform out (or commented) and only the browser steps are shown.
const DOWNLOADS: Partial<Record<Platform, { label: string; url: string }>> = {
  // windows: { label: "Download for Windows (.exe)", url: "https://YOUR-LINK/GURATIKE-Setup.exe" },
  // android: { label: "Download for Android (.apk)", url: "https://YOUR-LINK/GURATIKE.apk" },
  // mac: { label: "Download for Mac (.dmg)", url: "https://YOUR-LINK/GURATIKE-macOS-AppleSilicon.dmg" },
};

const PLATFORMS = Object.keys(GUIDES) as Platform[];

export const dynamicParams = false;

export function generateStaticParams() {
  return PLATFORMS.map((platform) => ({ platform }));
}

function getGuide(platform: string) {
  return PLATFORMS.includes(platform as Platform) ? GUIDES[platform as Platform] : undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ platform: string }>;
}): Promise<Metadata> {
  const { platform } = await params;
  const guide = getGuide(platform);
  return guide ? { title: guide.title, description: guide.intro } : {};
}

export default async function InstallPage({
  params,
}: {
  params: Promise<{ platform: string }>;
}) {
  const { platform } = await params;
  const guide = getGuide(platform) as Guide | undefined;
  if (!guide) notFound();

  const download = DOWNLOADS[platform as Platform];
  const border = "color-mix(in srgb, currentColor 18%, transparent)";
  const accent = { background: "var(--primary, #C1121F)" };
  const others = PLATFORMS.filter((p) => p !== platform);

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-16">
      <h1 className="text-3xl font-bold tracking-tight">{guide.title}</h1>
      <p className="mt-3 opacity-80">{guide.intro}</p>

      {download && (
        <section className="mt-10 rounded-2xl p-6" style={{ border: `1px solid ${border}` }}>
          <h2 className="text-lg font-semibold">Download the app</h2>
          <a
            href={download.url}
            className="mt-4 inline-block rounded-full px-6 py-3 font-semibold text-white"
            style={accent}
          >
            {download.label}
          </a>
          {guide.downloadNote && <p className="mt-4 text-sm opacity-75">{guide.downloadNote}</p>}
        </section>
      )}

      <div className="mt-6 space-y-6">
        {guide.sections.map((section) => (
          <section
            key={section.heading}
            className="rounded-2xl p-6"
            style={{ border: `1px solid ${border}` }}
          >
            <h2 className="text-lg font-semibold">
              {download ? `Or install from your browser: ${section.heading}` : section.heading}
            </h2>
            <ol className="mt-4 space-y-3">
              {section.steps.map((step, i) => (
                <li key={step} className="flex gap-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={accent}
                  >
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <nav aria-label="Other devices" className="mt-12">
        <p className="text-sm font-semibold uppercase tracking-wide opacity-60">Other devices</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {others.map((p) => (
            <li key={p}>
              <Link
                href={`/install/${p}`}
                className="inline-block rounded-full px-4 py-2 text-sm"
                style={{ border: `1px solid ${border}` }}
              >
                {GUIDES[p].name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Link
        href="/"
        className="mt-10 inline-block rounded-full px-6 py-3 font-semibold text-white"
        style={accent}
      >
        Back to GURATIKE
      </Link>
    </main>
  );
}