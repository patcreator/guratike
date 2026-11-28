import Link from "next/link";
import { SocialIcon, PaymentMark } from "@/components/site/Icons";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import type { Social } from "@/components/site/Nav";

export function Footer({
  site,
  socials,
  showNews = true,
}: {
  site: Record<string, any>;
  socials: Social[];
  showNews?: boolean;
}) {
  const year = new Date().getFullYear();
  const shortcode = process.env.USSD_SHORTCODE || "000";

  const columns = [
    {
      title: "Discover",
      links: [
        { href: "/", label: "All events" },
        { href: "/?loc=Kigali", label: "Events in Kigali" },
        { href: "/organizers", label: "Organizers" },
        ...(showNews ? [{ href: "/news", label: "News" }] : []),
      ],
    },
    {
      title: "Organizers",
      links: [
        { href: "/contact", label: "Register your event" },
        { href: "/organizers", label: "Organizer profiles" },
        { href: "/contact", label: "Sell tickets with us" },
        { href: "/contact", label: "Partnerships" },
      ],
    },
    {
      title: "Company",
      links: [
        { href: "/about", label: "About us" },
        { href: "/contact", label: "Contact us" },
        { href: "/contact", label: "Help & support" },
      ],
    },
    {
      title: "Legal",
      links: [
        { href: "/privacy", label: "Privacy policy" },
        { href: "/terms", label: "Terms & conditions" },
        { href: "/contact", label: "Refund policy" },
      ],
    },
  ];

  return (
        <div className="flex flex-col gap-4 border-t border-line p-7 text-[0.82rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.footerNote || "GURATIKE. All rights reserved."} |
            <a className="ms-2 hover:text-primary" href="https://www.patcreator.com" target="_blank" rel="noreferrer noopener">
              Created by Patcreator
            </a>
          </p>
          <p className="tnum">
            {site.address || "KG 7 Ave, Kigali, Rwanda"}
            {site.phone && (
              <>
                {" · "}
                <a href={`tel:${site.phone}`} className="hover:text-primary">{site.phone}</a>
              </>
            )}
            {site.email && (
              <>
                {" · "}
                <a href={`mailto:${site.email}`} className="hover:text-primary">{site.email}</a>
              </>
            )}
          </p>
        </div>
  );
}