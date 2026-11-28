"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";

type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  code: string;
  ticket: string;
  status: string;
  amount: number;
  createdAt: string;
};

export default function EventCustomers({
  customers,
}: {
  customers: Customer[];
}) {
  const [tab, setTab] = useState("customers");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");

  const pageSize = 10;

  const filtered = useMemo(() => {
    if (filter === "scanned") {
      return customers.filter((c) => c.status === "Scanned");
    }

    if (filter === "not-scanned") {
      return customers.filter((c) => c.status === "Not Scanned");
    }

    return customers;
  }, [customers, filter]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  function downloadCSV() {
    const header = [
      "Name",
      "Email",
      "Phone",
      "Ticket",
      "Ticket Code",
      "Status",
      "Amount",
    ];

    const rows = filtered.map((c) => [
      c.name,
      c.email,
      c.phone,
      c.ticket,
      c.code,
      c.status,
      c.amount,
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "event-customers.csv";
    a.click();

    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-4">
      {/* Tabs and actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15">
        <div className="flex gap-1">
          <button
            onClick={() => {
              setTab("customers");
              setPage(1);
            }}
            className={`rounded-t-xl border border-b-0 px-5 py-4 ${
              tab === "customers"
                ? "border-white/15 bg-[#151515] text-[#D29000]"
                : "border-transparent text-white/60"
            }`}
          >
            Customers ({customers.length})
          </button>

          <button
            onClick={() => setTab("tickets")}
            className={`rounded-t-xl border border-b-0 px-5 py-4 ${
              tab === "tickets"
                ? "border-white/15 bg-[#151515] text-[#D29000]"
                : "border-transparent text-white/60"
            }`}
          >
            Tickets
          </button>

          <button
            onClick={() => setTab("coupons")}
            className={`rounded-t-xl border border-b-0 px-5 py-4 ${
              tab === "coupons"
                ? "border-white/15 bg-[#151515] text-[#D29000]"
                : "border-transparent text-white/60"
            }`}
          >
            Coupons
          </button>
        </div>

        <div className="flex items-center gap-2 pb-2">
          <button
            type="button"
            disabled
            title="Manual ticket creation is not configured"
            className="rounded-lg border border-white/15 p-3 opacity-50"
          >
            <Plus size={18} />
          </button>

          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setPage(1);
            }}
            title="Reset filters"
            className="rounded-lg border border-white/15 p-3 hover:bg-white/5"
          >
            <SlidersHorizontal size={18} />
          </button>

          <button
            type="button"
            onClick={downloadCSV}
            title="Download CSV"
            className="rounded-lg border border-white/15 p-3 hover:bg-white/5"
          >
            <Download size={18} />
          </button>
        </div>
      </div>

      {/* Customers */}
      {tab === "customers" && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#151515]">
            <table className="w-full min-w-[850px] text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-[#202020] text-left text-white/80">
                  <th className="px-4 py-5">User</th>
                  <th className="px-4 py-5">Ticket</th>
                  <th className="px-4 py-5">Status</th>
                  <th className="px-4 py-5">Amount</th>
                  <th className="px-4 py-5">Date</th>
                </tr>
              </thead>

              <tbody>
                {visible.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-b border-white/[0.06] hover:bg-white/[0.025]"
                  >
                    <td className="px-4 py-5">
                      <div className="font-medium">
                        {customer.name}
                      </div>
                      <div className="mt-1 text-xs text-white/40">
                        {customer.email || customer.phone || customer.code}
                      </div>
                    </td>

                    <td className="px-4 py-5">
                      <span className="rounded-lg border border-dashed border-white/20 px-3 py-2">
                        <span className="mr-2 text-[#D29000]">1</span>
                        {customer.ticket}
                      </span>
                    </td>

                    <td className="px-4 py-5">
                      <span
                        className={
                          customer.status === "Scanned"
                            ? "text-red-500"
                            : "text-green-500"
                        }
                      >
                        {customer.status}
                      </span>
                    </td>

                    <td className="px-4 py-5">
                      {customer.amount.toLocaleString("en-US")} RWF
                    </td>

                    <td className="px-4 py-5 text-white/50">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}

                {visible.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-16 text-center text-white/40"
                    >
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {[
                ["all", "All"],
                ["scanned", "Scanned"],
                ["not-scanned", "Not Scanned"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => {
                    setFilter(value);
                    setPage(1);
                  }}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    filter === value
                      ? "border-[#D29000] text-[#D29000]"
                      : "border-white/10 text-white/60"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg p-2 disabled:opacity-30"
              >
                <ChevronLeft />
              </button>

              <span className="text-sm text-white/60">
                {page} / {pages}
              </span>

              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page >= pages}
                className="rounded-lg p-2 disabled:opacity-30"
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        </>
      )}

      {tab === "tickets" && (
        <div className="rounded-2xl border border-white/10 bg-[#151515] p-8 text-center text-white/50">
          Ticket types are managed from the Edit Event page.
        </div>
      )}

      {tab === "coupons" && (
        <div className="rounded-2xl border border-white/10 bg-[#151515] p-8 text-center text-white/50">
          Coupon management is not configured in the current database schema.
        </div>
      )}
    </section>
  );
}