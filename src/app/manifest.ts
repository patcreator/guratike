import type { MetadataRoute } from "next";

// Next's Manifest type can lag behind the spec, so newer fields are added here.
type AppManifest = MetadataRoute.Manifest & {
  launch_handler?: { client_mode: string | string[] };
  edge_side_panel?: { preferred_width?: number };
};

export default function manifest(): AppManifest {
  return {
    id: "/",
    name: "GURATIKE",
    short_name: "GURATIKE",
    description:
      "Discover and book live music, gospel, and community events in Rwanda with GURATIKE.",
    start_url: "/",
    scope: "/",
    lang: "en",
    dir: "ltr",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone", "minimal-ui"],
    orientation: "any",
    theme_color: "#C1121F",
    background_color: "#131010",
    categories: ["events", "entertainment", "music", "lifestyle"],

    // Reuse the already-open window when the app is launched again
    launch_handler: { client_mode: ["navigate-existing", "auto"] },
    // Usable in the Edge sidebar at narrow widths
    edge_side_panel: { preferred_width: 480 },

    icons: [
      {
        src: "/appstore-images/android/launchericon-48x48.png",
        sizes: "48x48",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/appstore-images/android/launchericon-72x72.png",
        sizes: "72x72",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/appstore-images/android/launchericon-96x96.png",
        sizes: "96x96",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/appstore-images/android/launchericon-144x144.png",
        sizes: "144x144",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/appstore-images/android/launchericon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/appstore-images/android/launchericon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/appstore-images/android/launchericon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/appstore-images/android/launchericon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],

    // Replace `sizes` with each image's real pixel dimensions.
    // "narrow" = phone screenshots, "wide" = desktop screenshots.
    screenshots: [
      {
        src: "/Screenshots/home.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "GURATIKE event discovery homepage",
      },
      {
        src: "/Screenshots/event-details-page.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Event details page with ticket selection",
      },
      {
        src: "/Screenshots/event-details-modal.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Event details modal",
      },
      {
        src: "/Screenshots/event-payment-modal.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Ticket booking and payment form",
      },
      {
        src: "/Screenshots/event-success-payment-page.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Payment confirmation and digital ticket",
      },
      {
        src: "/Screenshots/pay-modal.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Payment confirmation screen",
      },
      {
        src: "/Screenshots/ticket-sample.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Sample event ticket",
      },
      {
        src: "/Screenshots/wait-for-payment.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Payment processing screen",
      },
    ],

    related_applications: [],
    prefer_related_applications: false,

    shortcuts: [
      {
        name: "Home",
        short_name: "Home",
        url: "/",
        description: "Home page of GURATIKE",
      },
      {
        name: "Events",
        short_name: "Events",
        url: "/events",
        description: "Explore all events",
      },
      {
        name: "Organizer",
        short_name: "Organizer",
        url: "/organizer",
        description: "Create and manage your events portal",
      },
      {
        name: "Create Events",
        short_name: "Create",
        url: "/organizer/create",
        description: "Create a new event",
      },
    ],
  };
}