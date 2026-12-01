"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

export default function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const supabase = createClient();
    const { data, error } =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }

    if (!data.session) {
      // Happens only if "Confirm email" is still turned on in Supabase.
      setError(
        "Account created, but Supabase is asking for email confirmation. Turn off “Confirm email” in Supabase (Authentication → Sign In / Providers → Email)."
      );
      setBusy(false);
      return;
    }

    router.replace(nextPath);
    router.refresh();
  }

  const isSignIn = mode === "signin";
  const input =
    "mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200 dark:border-gray-700 dark:bg-gray-950 dark:focus:border-emerald-500 dark:focus:ring-emerald-900";

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-emerald-800 dark:text-emerald-400">
        {isSignIn ? "Log in" : "Create an account"}
      </h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        {isSignIn
          ? "Log in to save splits and see your history."
          : "Sign up with your email and a password."}
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800"
      >
        <div>
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={input}
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete={isSignIn ? "current-password" : "new-password"}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
          />
          {!isSignIn && (
            <p className="mt-1 text-xs text-gray-500">At least 6 characters.</p>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-200"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-emerald-700 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {busy ? "Please wait…" : isSignIn ? "Log in" : "Sign up"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
        {isSignIn ? "New here?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(isSignIn ? "signup" : "signin");
            setError("");
          }}
          className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
        >
          {isSignIn ? "Create an account" : "Log in"}
        </button>
      </p>
    </div>
  );
}
