import { Suspense } from "react";
import BillSplitter from "@/components/BillSplitter";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default function Home() {
  return (
    <Suspense fallback={<BillSplitter signedIn={false} />}>
      <SplitterWithUser />
    </Suspense>
  );
}

async function SplitterWithUser() {
  let signedIn = false;
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    signedIn = Boolean(user);
  }

  return <BillSplitter signedIn={signedIn} />;
}
