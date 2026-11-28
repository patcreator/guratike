import { Banknote, Calculator, Wallet } from "lucide-react";
import { methodMeta } from "@/lib/payment-methods";

const box = "flex size-9 items-center justify-center rounded-lg text-[10px] font-extrabold leading-none";

export function MethodBadge({ raw, none }: { raw: string | null; none: string }) {
  if (!raw) return <span className="text-muted">{none}</span>;
  const { kind, label } = methodMeta(raw);

  let icon: React.ReactNode;
  if (kind === "mtn") icon = <span className={`${box} bg-[#ffcc00] text-black`}>MTN</span>;
  else if (kind === "airtel") icon = <span className={`${box} bg-[#e40000] text-[9px] text-white`}>airtel</span>;
  else if (kind === "card") icon = <span className={`${box} bg-[#1a1f71] italic text-white`}>VISA</span>;
  else if (kind === "sinc") icon = <span className={`${box} bg-accent text-base text-accent-fg`}>S</span>;
  else if (kind === "pos")
    icon = (
      <span className={`${box} bg-accent-soft text-accent`}>
        <Calculator className="size-5" />
      </span>
    );
  else if (kind === "cash")
    icon = (
      <span className={`${box} bg-accent-soft text-accent`}>
        <Banknote className="size-5" />
      </span>
    );
  else
    return (
      <span className="inline-flex items-center gap-2 text-sm">
        <Wallet className="size-4 text-muted" /> {label}
      </span>
    );

  return (
    <span className="inline-flex" title={label} role="img" aria-label={label}>
      {icon}
    </span>
  );
}