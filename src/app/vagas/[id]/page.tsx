import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { ApplyButton } from "./apply-button";

export default async function VagaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: job } = await supabase
    .from("jobs")
    .select("id, title, description, min_score, companies(name)")
    .eq("id", id)
    .single();

  if (!job) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-body">Vaga não encontrada.</p>
      </main>
    );
  }

  const companyName = (job.companies as unknown as { name: string } | null)?.name ?? "Empresa";

  return (
    <main className="min-h-screen bg-wash px-6 py-12">
      <div className="max-w-2xl mx-auto bg-white rounded-xl p-8">
        <p className="text-sm text-muted">{companyName}</p>
        <h1 className="text-2xl font-semibold text-ink mt-1">{job.title}</h1>
        <p className="text-body mt-4 whitespace-pre-wrap">{job.description}</p>

        {job.min_score != null && (
          <p className="text-xs text-body mt-4">Score mínimo sugerido: {job.min_score}</p>
        )}

        <div className="flex gap-3 mt-8">
          <ApplyButton jobId={job.id} />
          <Link href={`/indicar?jobId=${job.id}`}>
            <Button variant="ghost">Pedir indicação pra essa vaga</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
