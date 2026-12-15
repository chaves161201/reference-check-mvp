import { RequestForm } from "./request-form";

export default async function IndicarPage({
  searchParams,
}: {
  searchParams: Promise<{ jobId?: string }>;
}) {
  const { jobId } = await searchParams;

  return (
    <main className="min-h-screen bg-wash px-6 py-12">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-semibold text-ink mb-2">Pedir indicação</h1>
        <p className="text-body text-sm mb-6">
          Chama alguém que já trabalhou com você. Se a pessoa ainda não está na rede,
          ela recebe o convite por WhatsApp.
        </p>
        <RequestForm jobId={jobId ?? null} />
      </div>
    </main>
  );
}
