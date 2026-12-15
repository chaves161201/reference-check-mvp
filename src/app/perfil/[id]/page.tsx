import { createClient } from "@/lib/supabase/server";
import { candidateScore, referralScore } from "@/lib/scoring";

export default async function PerfilPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, linkedin_url")
    .eq("id", id)
    .single();

  if (!profile) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-body">Perfil não encontrado.</p>
      </main>
    );
  }

  const { data: referrals } = await supabase
    .from("referrals")
    .select(
      "id, body, relationship_confirmed_by_referrer, relationship_confirmed_by_candidate, referrer:referrer_id(full_name, linkedin_url)",
    )
    .eq("candidate_id", id);

  const scoringInput = (referrals ?? []).map((r) => ({
    body: r.body,
    relationshipConfirmedByReferrer: r.relationship_confirmed_by_referrer,
    relationshipConfirmedByCandidate: r.relationship_confirmed_by_candidate,
    referrerHasLinkedin: Boolean(
      (r.referrer as unknown as { linkedin_url: string | null } | null)?.linkedin_url,
    ),
  }));

  const score = candidateScore(scoringInput);

  return (
    <main className="min-h-screen bg-wash px-6 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl p-8 mb-6">
          <h1 className="text-2xl font-semibold text-ink">{profile.full_name}</h1>
          <p className="text-sm text-body mt-2">
            {referrals?.length ?? 0} indicação{(referrals?.length ?? 0) === 1 ? "" : "ões"}
          </p>
          <div className="mt-4 inline-flex items-center gap-2">
            <span className="text-3xl font-semibold text-orange">{score}</span>
            <span className="text-sm text-muted">score de reputação</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {(referrals ?? []).map((r, i) => {
            const referrer = r.referrer as unknown as { full_name: string } | null;
            return (
              <div key={r.id} className="bg-white rounded-xl p-6">
                <p className="text-sm text-muted mb-2">{referrer?.full_name ?? "Indicador"}</p>
                <p className="text-ink">{r.body}</p>
                <p className="text-xs text-body mt-3">
                  Peso dessa indicação no score: {referralScore(scoringInput[i])}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
