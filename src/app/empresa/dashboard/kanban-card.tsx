"use client";

import { useTransition } from "react";
import { advanceApplication } from "./actions";
import { nextStatus } from "@/lib/application-status";
import { ApplicationStatus } from "@/lib/types";

const LABELS: Record<ApplicationStatus, string> = {
  aplicado: "Mover pra entrevista",
  entrevista: "Mover pra oferta",
  oferta: "Confirmar contratação",
  contratado: "",
};

export function KanbanCard({
  applicationId,
  candidateName,
  status,
}: {
  applicationId: string;
  candidateName: string;
  status: ApplicationStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const next = nextStatus(status);

  function handleAdvance() {
    if (!next) return;
    startTransition(async () => {
      await advanceApplication(applicationId, next);
    });
  }

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm">
      <p className="text-sm font-medium text-ink">{candidateName}</p>
      {next && (
        <button
          onClick={handleAdvance}
          disabled={isPending}
          className="text-xs text-orange mt-2 font-semibold hover:text-orange-hover"
        >
          {isPending ? "Movendo..." : LABELS[status]}
        </button>
      )}
    </div>
  );
}
