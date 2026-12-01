import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { deleteSplit } from "@/app/actions";
import { formatCents } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

type Split = {
  id: string;
  label: string | null;
  bill_cents: number;
  tip_percent: number;
  people: number;
  tip_cents: number;
  total_cents: number;
  per_person_cents: number;
  created_at: string;
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function HistoryPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight text-emerald-800 dark:text-emerald-400">
        History
      </h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Splits you&apos;ve saved, newest first.
      </p>
      <Suspense
        fallback={<p className="mt-6 text-sm text-gray-500">Loading your splits…</p>}
      >
        <SplitList />
      </Suspense>
    </main>
  );
}

async function SplitList() {
  if (!isSupabaseConfigured) redirect("/login");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/history");

  const { data, error } = await supabase
    .from("splits")
    .select("*")
    .order("created_at", { ascending: false });

  const splits = (data ?? []) as Split[];

  return (
    <>
      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200"
        >
          Couldn&apos;t load your history: {error.message}
        </p>
      ) : splits.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
          <p className="text-gray-600 dark:text-gray-400">No saved splits yet.</p>
          <Link
            href="/"
            className="mt-3 inline-block font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Split a bill →
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {splits.map((s) => (
            <li
              key={s.id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {s.label || "Untitled split"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {dateFormat.format(new Date(s.created_at))}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold tabular-nums text-emerald-800 dark:text-emerald-400">
                    {formatCents(s.per_person_cents)}
                  </p>
                  <p className="text-xs text-gray-500">per person</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-400">
                <span className="tabular-nums">
                  {formatCents(s.bill_cents)} + {Number(s.tip_percent)}% tip ={" "}
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {formatCents(s.total_cents)}
                  </span>{" "}
                  · {s.people} {s.people === 1 ? "person" : "people"}
                </span>
                <form action={deleteSplit}>
                  <input type="hidden" name="id" value={s.id} />
                  <button
                    type="submit"
                    className="rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
