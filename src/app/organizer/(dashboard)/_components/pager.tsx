import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { getT } from "@/lib/i18n/server";

function pageItems(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap", pages];
  if (page >= pages - 3) return [1, "gap", pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, "gap", page - 1, page, page + 1, "gap", pages];
}

function PageBtn({
  to,
  active,
  disabled,
  label,
  children,
}: {
  to: string;
  active?: boolean;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const cls = cn(
    "flex size-9 items-center justify-center rounded-lg border text-sm",
    active ? "border-accent text-accent" : "border-line text-muted hover:text-fg",
    disabled && "pointer-events-none opacity-40",
  );
  return disabled ? (
    <span className={cls} aria-hidden>
      {children}
    </span>
  ) : (
    <Link href={to} aria-label={label} aria-current={active ? "page" : undefined} className={cls}>
      {children}
    </Link>
  );
}

export async function Pager({
  page,
  pages,
  hrefFor,
}: {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
}) {
  const { t } = await getT();
  if (pages <= 1) return null;
  return (
    <nav className="flex items-center gap-1.5">
      <PageBtn to={hrefFor(page - 1)} disabled={page <= 1} label={t("evl.prev")}>
        <ChevronLeft className="size-4" />
      </PageBtn>
      {pageItems(page, pages).map((n, i) =>
        n === "gap" ? (
          <span key={`g${i}`} className="px-1 text-muted">
            •••
          </span>
        ) : (
          <PageBtn key={n} to={hrefFor(n)} active={n === page} label={String(n)}>
            {n}
          </PageBtn>
        ),
      )}
      <PageBtn to={hrefFor(page + 1)} disabled={page >= pages} label={t("evl.next")}>
        <ChevronRight className="size-4" />
      </PageBtn>
    </nav>
  );
}