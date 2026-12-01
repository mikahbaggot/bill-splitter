"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatCents } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

const TIP_PRESETS = [0, 15, 18, 20];

// Parse a text field into a non-negative number (empty or invalid → 0).
function toNumber(value: string): number {
  const n = parseFloat(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export default function BillSplitter({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [bill, setBill] = useState("");
  const [tipPercent, setTipPercent] = useState(18);
  const [customTip, setCustomTip] = useState("");
  const [people, setPeople] = useState(2);
  const [label, setLabel] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  // The inputs at the moment of the last successful save.
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const usingCustomTip = customTip !== "";
  const tipRate = usingCustomTip ? toNumber(customTip) : tipPercent;

  // Work in whole cents so the shares always add back up to the total.
  const billCents = Math.round(toNumber(bill) * 100);
  const tipCents = Math.round((billCents * tipRate) / 100);
  const totalCents = billCents + tipCents;

  const baseShare = Math.floor(totalCents / people);
  const leftoverCents = totalCents - baseShare * people;
  // `leftoverCents` people pay one extra cent.

  const currentKey = JSON.stringify([billCents, tipRate, people, label.trim()]);
  const justSaved = savedKey === currentKey;

  function changePeople(delta: number) {
    setPeople((p) => Math.min(50, Math.max(1, p + delta)));
  }

  function reset() {
    setBill("");
    setTipPercent(18);
    setCustomTip("");
    setPeople(2);
    setLabel("");
    setSaveError("");
  }

  async function save() {
    if (!signedIn) {
      router.push("/login?next=/");
      return;
    }

    setSaving(true);
    setSaveError("");

    const supabase = createClient();
    const { error } = await supabase.from("splits").insert({
      label: label.trim() || null,
      bill_cents: billCents,
      tip_percent: tipRate,
      people,
      tip_cents: tipCents,
      total_cents: totalCents,
      per_person_cents: baseShare,
    });

    setSaving(false);
    if (error) {
      setSaveError(error.message);
    } else {
      setSavedKey(currentKey);
      router.refresh();
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight text-emerald-800 dark:text-emerald-400">
        Split a bill
      </h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Enter the bill, pick a tip, and see what everyone owes.
      </p>

      <section className="mt-6 space-y-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
        {/* Bill amount */}
        <div>
          <label htmlFor="bill" className="block text-sm font-medium">
            Bill amount
          </label>
          <div className="relative mt-2">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-500">
              $
            </span>
            <input
              id="bill"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={bill}
              onChange={(e) => setBill(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-7 pr-3 text-lg outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200 dark:border-gray-700 dark:bg-gray-950 dark:focus:border-emerald-500 dark:focus:ring-emerald-900"
            />
          </div>
        </div>

        {/* Tip */}
        <div>
          <span className="block text-sm font-medium">Tip</span>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {TIP_PRESETS.map((pct) => {
              const active = !usingCustomTip && tipPercent === pct;
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    setTipPercent(pct);
                    setCustomTip("");
                  }}
                  className={`rounded-lg py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-emerald-700 text-white"
                      : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"
                  }`}
                >
                  {pct}%
                </button>
              );
            })}
            <input
              type="number"
              inputMode="decimal"
              min="0"
              placeholder="Other"
              aria-label="Custom tip percent"
              value={customTip}
              onChange={(e) => setCustomTip(e.target.value)}
              className={`w-full rounded-lg border px-2 py-2 text-center text-sm outline-none focus:ring-2 focus:ring-emerald-200 dark:bg-gray-950 dark:focus:ring-emerald-900 ${
                usingCustomTip
                  ? "border-emerald-600 dark:border-emerald-500"
                  : "border-gray-300 focus:border-emerald-600 dark:border-gray-700"
              }`}
            />
          </div>
        </div>

        {/* Number of people */}
        <div>
          <span className="block text-sm font-medium">Number of people</span>
          <div className="mt-2 flex items-center gap-4">
            <button
              type="button"
              onClick={() => changePeople(-1)}
              disabled={people <= 1}
              aria-label="Remove a person"
              className="h-10 w-10 rounded-full bg-emerald-50 text-xl font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-40 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"
            >
              −
            </button>
            <span className="w-8 text-center text-2xl font-semibold tabular-nums">
              {people}
            </span>
            <button
              type="button"
              onClick={() => changePeople(1)}
              disabled={people >= 50}
              aria-label="Add a person"
              className="h-10 w-10 rounded-full bg-emerald-50 text-xl font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-40 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"
            >
              +
            </button>
          </div>
        </div>

        {/* Optional label for history */}
        <div>
          <label htmlFor="label" className="block text-sm font-medium">
            What&apos;s it for?{" "}
            <span className="font-normal text-gray-500">(optional)</span>
          </label>
          <input
            id="label"
            type="text"
            maxLength={80}
            placeholder="e.g. Friday dinner"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200 dark:border-gray-700 dark:bg-gray-950 dark:focus:border-emerald-500 dark:focus:ring-emerald-900"
          />
        </div>
      </section>

      {/* Results */}
      <section className="mt-6 rounded-2xl bg-emerald-800 p-6 text-white shadow-sm dark:bg-emerald-900">
        <div className="flex items-baseline justify-between">
          <span className="text-emerald-100">Each person pays</span>
          <span className="text-4xl font-bold tabular-nums">
            {formatCents(baseShare)}
          </span>
        </div>
        {leftoverCents > 0 && (
          <p className="mt-1 text-right text-sm text-emerald-100">
            {leftoverCents} {leftoverCents === 1 ? "person pays" : "people pay"}{" "}
            {formatCents(baseShare + 1)} to cover the extra cent
            {leftoverCents === 1 ? "" : "s"}
          </p>
        )}

        <dl className="mt-5 space-y-1 border-t border-emerald-600 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-emerald-100">Bill</dt>
            <dd className="tabular-nums">{formatCents(billCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-emerald-100">Tip ({tipRate}%)</dt>
            <dd className="tabular-nums">{formatCents(tipCents)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatCents(totalCents)}</dd>
          </div>
        </dl>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-emerald-700 py-2.5 font-semibold text-white ring-1 ring-emerald-500 hover:bg-emerald-600 dark:bg-emerald-800 dark:hover:bg-emerald-700"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || justSaved || (signedIn && billCents === 0)}
            className="rounded-lg bg-white py-2.5 font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-70 dark:bg-emerald-100 dark:text-emerald-900 dark:hover:bg-emerald-200"
          >
            {!signedIn
              ? "Log in to save"
              : saving
                ? "Saving…"
                : justSaved
                  ? "Saved ✓"
                  : "Save"}
          </button>
        </div>

        {justSaved && (
          <p className="mt-3 text-center text-sm text-emerald-100">
            Saved to your{" "}
            <Link href="/history" className="font-semibold underline">
              history
            </Link>
            .
          </p>
        )}
        {saveError && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800"
          >
            Couldn&apos;t save: {saveError}
          </p>
        )}
      </section>
    </main>
  );
}
