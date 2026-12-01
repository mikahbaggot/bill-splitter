import { Suspense } from "react";
import LoginForm from "./LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      {isSupabaseConfigured ? (
        <Suspense fallback={<LoginForm nextPath="/" />}>
          <LoginWithRedirect searchParams={searchParams} />
        </Suspense>
      ) : (
        <div className="rounded-2xl bg-amber-50 p-6 text-sm text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-100 dark:ring-amber-900">
          <h1 className="text-lg font-semibold">Supabase isn&apos;t set up yet</h1>
          <p className="mt-2">
            Copy <code>.env.example</code> to <code>.env.local</code>, add your
            Supabase project URL and key, then restart <code>npm run dev</code>.
          </p>
        </div>
      )}
    </main>
  );
}

async function LoginWithRedirect({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { next } = await searchParams;
  // Only allow redirects back to pages on this site.
  const nextPath =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/";

  return <LoginForm nextPath={nextPath} />;
}
