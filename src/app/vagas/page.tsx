import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function VagasPage() {
  const supabase = await createClient();
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, description, min_score, companies(name)")
    .eq("status", "open")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-wash px-6 py-12">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold text-ink mb-8">Vagas abertas</h1>
        <div className="flex flex-col gap-4">
          {jobs?.length ? (
            jobs.map((job) => (
              <Link
                key={job.id}
                href={`/vagas/${job.id}`}
                className="block bg-white rounded-xl p-6 hover:shadow-sm transition-shadow"
              >
                <h2 className="text-lg font-semibold text-ink">{job.title}</h2>
                <p className="text-sm text-muted mt-1">
                  {(job.companies as unknown as { name: string } | null)?.name ?? "Empresa"}
                </p>
                {job.min_score != null && (
                  <p className="text-xs text-body mt-2">Score mínimo sugerido: {job.min_score}</p>
                )}
              </Link>
            ))
          ) : (
            <p className="text-body text-sm">Nenhuma vaga aberta no momento.</p>
          )}
        </div>
      </div>
    </main>
  );
}
