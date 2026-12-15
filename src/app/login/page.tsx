"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/vagas";

  async function signInWithLinkedIn() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "linkedin_oidc",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm bg-white rounded-xl p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-ink mb-2">Entrar</h1>
      <p className="text-body text-sm mb-6">
        Login verifica identidade pelo LinkedIn. Não puxamos seu histórico de emprego —
        isso você confirma você mesmo em cada indicação.
      </p>
      <Button className="w-full" onClick={signInWithLinkedIn} disabled={loading}>
        {loading ? "Redirecionando..." : "Entrar com LinkedIn"}
      </Button>
      {error && <p className="text-sm text-orange mt-4">{error}</p>}
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-wash">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
