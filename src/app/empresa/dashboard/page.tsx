import { createClient } from "@/lib/supabase/server";
import { KanbanCard } from "./kanban-card";
import { ApplicationStatus } from "@/lib/types";

const COLUMNS: { key: ApplicationStatus; label: string }[] = [
  { key: "aplicado", label: "Aplicado" },
  { key: "entrevista", label: "Entrevista" },
  { key: "oferta", label: "Oferta" },
  { key: "contratado", label: "Contratado" },
];

export default async function EmpresaDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-body">Faça login com uma conta de empresa pra ver o dashboard.</p>
      </main>
    );
  }

  const { data: membership } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("profile_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-body">Esse perfil não está vinculado a nenhuma empresa ainda.</p>
      </main>
    );
  }

  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title")
    .eq("company_id", membership.company_id);

  const jobIds = (jobs ?? []).map((j) => j.id);

  const { data: applications } = await supabase
    .from("job_applications")
    .select("id, status, job_id, candidate:candidate_id(full_name)")
    .in("job_id", jobIds.length > 0 ? jobIds : ["00000000-0000-0000-0000-000000000000"]);

  const jobTitleById = new Map((jobs ?? []).map((j) => [j.id, j.title]));

  return (
    <main className="min-h-screen bg-wash px-6 py-12">
      <h1 className="text-2xl font-semibold text-ink mb-8">Candidatos</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {COLUMNS.map((col) => {
          const items = (applications ?? []).filter((a) => a.status === col.key);
          return (
            <div key={col.key}>
              <h2 className="text-sm font-semibold text-muted uppercase tracking-wide mb-3">
                {col.label} ({items.length})
              </h2>
              <div className="flex flex-col gap-3">
                {items.map((a) => {
                  const candidate = a.candidate as unknown as { full_name: string } | null;
                  return (
                    <div key={a.id}>
                      <p className="text-xs text-body mb-1">{jobTitleById.get(a.job_id)}</p>
                      <KanbanCard
                        applicationId={a.id}
                        candidateName={candidate?.full_name ?? "Candidato"}
                        status={a.status as ApplicationStatus}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
