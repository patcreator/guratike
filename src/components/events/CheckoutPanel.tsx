import { X } from "lucide-react";
import { T } from "@/components/ui/theme";
import { cn } from "@/lib/format";

// Placeholder content. Not connected to the cart or orders yet.
export function CheckoutPanel() {
  return (
    <>
      <div className={cn("flex border-b", T.border)}>
        <button type="button" className={cn("flex-1 cursor-pointer py-3 text-xs font-bold", T.field)}>MY TICKETS (1)</button>
        <button type="button" className={cn("flex-1 cursor-pointer border-l py-3 text-xs font-bold hover:text-yellow-400", T.border, T.muted)}>
          HISTORY (0)
        </button>
      </div>

      <div className={cn("border-b p-2 text-center text-sm font-bold", T.border, T.field)}>Checkout</div>

      <div className="m-2 flex items-start justify-between rounded-lg bg-yellow-100 p-2 text-xs text-black">
        <span>
          Add 3 more tickets with min value of 5k each, to qualify for a 5% Discount.{" "}
          <a href="#" className="cursor-pointer font-bold underline">Read more</a>
        </span>
        <X size={14} className="shrink-0 cursor-pointer" />
      </div>

      <div className={cn("border-b p-3", T.border, T.field)}>
        <div className="mb-2 flex items-start justify-between">
          <div className="text-sm font-bold">
            <div>Tech Summit 2026</div>
            <div className={cn("text-xs font-normal", T.muted)}>Kigali Convention Center</div>
          </div>
          <button type="button" aria-label="Remove ticket" className={cn("cursor-pointer hover:text-red-500", T.muted)}>
            <X size={16} />
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between">
          <span className="rounded bg-gray-200 px-1.5 py-0.5 text-xs font-bold text-black dark:bg-[#333] dark:text-white">VIP Ticket</span>
          <span className="rounded bg-gray-300 px-2 py-0.5 text-sm font-bold text-black dark:bg-gray-600 dark:text-white">50,000 RWF</span>
        </div>

        <div className={cn("mb-2 text-[10px]", T.muted)}>25/11/2026 14:30</div>

        <div className={cn("flex items-center rounded-lg border px-2 py-1 transition-colors focus-within:border-yellow-400", T.panel, T.border)}>
          <input type="text" placeholder="Qty" className="w-full bg-transparent text-sm outline-none" defaultValue="1" />
        </div>
      </div>

      <div className={cn("mt-auto border-t p-4", T.border)}>
        <button type="button" className="w-full cursor-pointer rounded-lg bg-yellow-400 py-2 font-bold text-black transition-colors hover:bg-yellow-300">
          PAY 50,000 RWF
        </button>
        <div className={cn("mt-2 text-center text-xs", T.muted)}>Min purchase is 1 ticket</div>
      </div>
    </>
  );
}