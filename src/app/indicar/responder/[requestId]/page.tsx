import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RespondForm } from "./respond-form";

export default async function ResponderPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: request } = await supabase
    .from("referral_requests")
    .select("id, status, candidate_id, profiles(full_name)")
    .eq("id", requestId)
    .single();

  if (!request) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-body">Pedido não encontrado.</p>
      </main>
    );
  }

  const candidateName = (request.profiles as unknown as { full_name: string } | null)?.full_name ?? "esse candidato";

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-wash px-6">
        <div className="max-w-sm text-center">
          <p className="text-ink mb-6">
            {candidateName} pediu que você escrevesse uma indicação pra ele na Reference Check.
          </p>
          <Link href={`/login?next=/indicar/responder/${requestId}`}>
            <Button>Entrar pra responder</Button>
          </Link>
        </div>
      </main>
    );
  }

  if (request.status === "respondida") {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-body">Esse pedido já foi respondido.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-wash px-6 py-12">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-semibold text-ink mb-6">Escrever indicação</h1>
        <RespondForm requestId={request.id} candidateId={request.candidate_id} candidateName={candidateName} />
      </div>
    </main>
  );
}
