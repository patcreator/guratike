"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type {
  OrganizerTransaction,
} from "@/lib/organizer/transactions";

type Props = {
  transactions: OrganizerTransaction[];
};

type SortKey = "amount" | "type" | "method" | "status" | "initiatedAt";

const PAGE_SIZE = 15;

function formatAmount(amount: string, currency: string) {
  return `${Number(amount).toLocaleString("en-US")} ${currency}`;
}

function maskPhone(phone: string | null) {
  if (!phone) return "None";

  if (phone.length <= 6) return phone;

  return `${phone.slice(0, 5)}****${phone.slice(-3)}`;
}

function relativeTime(date: string) {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000,
  );

  if (seconds < 60) return "Just now";

  const units: [number, string][] = [
    [60 * 60 * 24 * 365, "year"],
    [60 * 60 * 24 * 30, "month"],
    [60 * 60 * 24 * 7, "week"],
    [60 * 60 * 24, "day"],
    [60 * 60, "hour"],
    [60, "minute"],
  ];

  for (const [size, name] of units) {
    const value = Math.floor(seconds / size);

    if (value >= 1) {
      return `${value}${name === "month" ? "mo" : name[0]} ago`;
    }
  }

  return "Just now";
}

function statusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "success":
    case "paid":
    case "completed":
      return "border-green-900 bg-green-950/60 text-green-500";

    case "pending":
    case "processing":
      return "border-yellow-900 bg-yellow-950/50 text-yellow-500";

    case "failed":
    case "cancelled":
    case "expired":
      return "border-red-900 bg-red-950/50 text-red-500";

    default:
      return "border-neutral-700 bg-neutral-900 text-neutral-400";
  }
}

function methodLabel(method: string | null) {
  if (!method) return "Unknown";

  const value = method.toLowerCase();

  if (value.includes("mtn")) return "MTN MoMo";
  if (value.includes("airtel")) return "Airtel Money";
  if (value.includes("pesapal")) return "Pesapal";
  if (value.includes("card")) return "Card";

  return method.replaceAll("_", " ");
}

function MethodIcon({ method }: { method: string | null }) {
  const value = (method ?? "").toLowerCase();

  if (value.includes("mtn")) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#ffca05] text-[10px] font-black text-black">
        MTN
      </div>
    );
  }

  if (value.includes("airtel")) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-red-600 text-[9px] font-bold text-white">
        Airtel
      </div>
    );
  }

  if (value.includes("pesapal") || value.includes("card")) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-neutral-700 bg-neutral-900 text-lg">
        <span>▤</span>
      </div>
    );
  }

  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-md border border-neutral-700 bg-neutral-900 text-lg text-neutral-400">
      ?
    </div>
  );
}

export default function TransactionsTable({ transactions }: Props) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("initiatedAt");
  const [ascending, setAscending] = useState(false);
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions
      .filter((transaction) => {
        const matchesSearch =
          !query ||
          transaction.ref.toLowerCase().includes(query) ||
          (transaction.email ?? "").toLowerCase().includes(query) ||
          (transaction.phone ?? "").toLowerCase().includes(query) ||
          (transaction.eventTitle ?? "").toLowerCase().includes(query);

        const matchesType =
          typeFilter === "all" || transaction.type === typeFilter;

        const matchesStatus =
          statusFilter === "all" ||
          transaction.status.toLowerCase() === statusFilter;

        const matchesMethod =
          methodFilter === "all" ||
          methodLabel(transaction.method).toLowerCase() === methodFilter;

        return (
          matchesSearch &&
          matchesType &&
          matchesStatus &&
          matchesMethod
        );
      })
      .sort((a, b) => {
        let result = 0;

        if (sortKey === "amount") {
          result = Number(a.amount) - Number(b.amount);
        } else if (sortKey === "type") {
          result = a.type.localeCompare(b.type);
        } else if (sortKey === "method") {
          result = (a.method ?? "").localeCompare(b.method ?? "");
        } else if (sortKey === "status") {
          result = a.status.localeCompare(b.status);
        } else {
          result =
            new Date(a.initiatedAt).getTime() -
            new Date(b.initiatedAt).getTime();
        }

        return ascending ? result : -result;
      });
  }, [
    transactions,
    search,
    typeFilter,
    statusFilter,
    methodFilter,
    sortKey,
    ascending,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function sortBy(key: SortKey) {
    if (sortKey === key) {
      setAscending(!ascending);
    } else {
      setSortKey(key);
      setAscending(true);
    }

    setPage(1);
  }

  function changeFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    setter(value);
    setPage(1);
  }

  async function refresh() {
    setRefreshing(true);

    try {
      router.refresh();
    } finally {
      window.setTimeout(() => setRefreshing(false), 800);
    }
  }

  const selectClass =
    "rounded-lg border border-neutral-800 bg-[#151515] px-3 py-2 text-sm text-neutral-300 outline-none focus:border-[#D29000]";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between rounded-2xl bg-[#141414] p-4">
        <h1 className="text-xl font-semibold text-neutral-200">
          Transactions ({transactions.length})
        </h1>

        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          aria-label="Refresh transactions"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-700 text-lg text-neutral-300 transition hover:bg-neutral-800 disabled:opacity-50"
        >
          <span className={refreshing ? "animate-spin" : ""}>↻</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl bg-[#141414] p-4 lg:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search reference, email, phone or event..."
          className="min-w-0 flex-1 rounded-lg border border-neutral-800 bg-[#0b0b0b] px-4 py-2.5 text-sm text-white outline-none placeholder:text-neutral-600 focus:border-[#D29000]"
        />

        <select
          value={typeFilter}
          onChange={(e) =>
            changeFilter(setTypeFilter, e.target.value)
          }
          className={selectClass}
        >
          <option value="all">All types</option>
          <option value="event_payment">Event Payment</option>
          <option value="withdrawal">Withdraw</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            changeFilter(setStatusFilter, e.target.value)
          }
          className={selectClass}
        >
          <option value="all">All statuses</option>
          <option value="success">Success</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={methodFilter}
          onChange={(e) =>
            changeFilter(setMethodFilter, e.target.value)
          }
          className={selectClass}
        >
          <option value="all">All methods</option>
          <option value="mtn momo">MTN MoMo</option>
          <option value="airtel money">Airtel Money</option>
          <option value="pesapal">Pesapal</option>
          <option value="card">Card</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl bg-[#141414]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="border-b border-neutral-800 bg-[#1c1c1c] text-sm text-neutral-300">
                <th className="px-4 py-4 font-semibold">Amount</th>

                <th className="px-4 py-4 font-semibold">
                  <button onClick={() => sortBy("type")}>
                    Type ↕
                  </button>
                </th>

                <th className="px-4 py-4 font-semibold">Email</th>
                <th className="px-4 py-4 font-semibold">Phone</th>

                <th className="px-4 py-4 font-semibold">
                  <button onClick={() => sortBy("method")}>
                    Method ↕
                  </button>
                </th>

                <th className="px-4 py-4 font-semibold">
                  <button onClick={() => sortBy("status")}>
                    Status ↕
                  </button>
                </th>

                <th className="px-4 py-4 font-semibold">
                  <button onClick={() => sortBy("initiatedAt")}>
                    Initiated ↕
                  </button>
                </th>
              </tr>
            </thead>

            <tbody>
              {paginated.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="border-b border-neutral-800/60 text-sm transition hover:bg-neutral-900/70"
                >
                  <td className="whitespace-nowrap px-4 py-5 font-medium text-neutral-200">
                    {formatAmount(
                      transaction.amount,
                      transaction.currency,
                    )}
                  </td>

                  <td className="px-4 py-5">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-md border px-2 py-1 text-xs ${
                        transaction.type === "withdrawal"
                          ? "border-orange-900/80 bg-orange-950/40 text-orange-500"
                          : "border-green-900/80 bg-green-950/40 text-green-500"
                      }`}
                    >
                      {transaction.type === "withdrawal"
                        ? "Withdraw"
                        : "Event Payment"}
                    </span>
                  </td>

                  <td className="max-w-[200px] truncate px-4 py-5 text-neutral-400">
                    {transaction.email || "None"}
                  </td>

                  <td className="whitespace-nowrap px-4 py-5 text-neutral-300">
                    {maskPhone(transaction.phone)}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <MethodIcon method={transaction.method} />
                      <span className="text-xs text-neutral-400">
                        {methodLabel(transaction.method)}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-5">
                    <span
                      className={`inline-flex rounded-md border px-2 py-1 text-xs capitalize ${statusStyle(transaction.status)}`}
                    >
                      {transaction.status}
                    </span>
                  </td>

                  <td
                    className="whitespace-nowrap px-4 py-5 text-neutral-300"
                    title={new Date(
                      transaction.initiatedAt,
                    ).toLocaleString()}
                  >
                    {relativeTime(transaction.initiatedAt)}
                  </td>
                </tr>
              ))}

              {paginated.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-20 text-center"
                  >
                    <p className="text-neutral-300">
                      No transactions found
                    </p>
                    <p className="mt-2 text-sm text-neutral-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-neutral-800 p-4 sm:flex-row">
          <p className="text-sm text-neutral-500">
            Showing{" "}
            {filtered.length === 0
              ? 0
              : (currentPage - 1) * PAGE_SIZE + 1}
            {" - "}
            {Math.min(currentPage * PAGE_SIZE, filtered.length)}
            {" of "}
            {filtered.length} transactions
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-neutral-800 px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Previous
            </button>

            <span className="px-3 text-sm text-neutral-400">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setPage((p) => Math.min(totalPages, p + 1))
              }
              className="rounded-lg border border-neutral-800 px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}