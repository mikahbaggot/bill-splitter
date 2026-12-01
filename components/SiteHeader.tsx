import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions";
import ThemeToggle from "@/components/ThemeToggle";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const navLink =
  "rounded-md px-2.5 py-1.5 font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800";

export default function SiteHeader() {
  return (
    <header className="border-b border-gray-200 bg-white/80 dark:border-gray-800 dark:bg-gray-950/80">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-emerald-800 dark:text-emerald-400"
        >
          Bill Splitter
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/" className={navLink}>
            Split
          </Link>
          <Link href="/history" className={navLink}>
            History
          </Link>
          {/* Who's logged in is only known at request time. */}
          <Suspense fallback={<span className={`${navLink} invisible`}>Log in</span>}>
            <AuthLink />
          </Suspense>
          <span className="ml-1">
            <ThemeToggle />
          </span>
        </nav>
      </div>
    </header>
  );
}

async function AuthLink() {
  let email: string | null = null;
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    email = user?.email ?? null;
  }

  if (!email) {
    return (
      <Link href="/login" className={navLink}>
        Log in
      </Link>
    );
  }

  return (
    <form action={signOut}>
      <button type="submit" className={navLink} title={`Signed in as ${email}`}>
        Sign out
      </button>
    </form>
  );
}
