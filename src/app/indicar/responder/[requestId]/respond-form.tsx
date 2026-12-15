"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { submitReferral } from "./actions";

export function RespondForm({
  requestId,
  candidateId,
  candidateName,
}: {
  requestId: string;
  candidateId: string;
  candidateName: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [confirmRelationship, setConfirmRelationship] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await submitReferral({ requestId, candidateId, body, confirmRelationship });
      if (result.error) {
        setError(result.error);
      } else {
        setDone(true);
      }
    });
  }

  if (done) {
    return <p className="text-ink">Indicação enviada. Obrigado por colocar seu nome nisso.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 flex flex-col gap-4">
      <div>
        <label htmlFor="body" className="text-sm text-ink block mb-1">
          Sua indicação pra {candidateName}
        </label>
        <textarea
          id="body"
          required
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Conte como trabalhou com essa pessoa e por que a indica."
          className="w-full rounded-lg border border-rule px-3 py-2 text-sm"
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-body">
        <input
          type="checkbox"
          checked={confirmRelationship}
          onChange={(e) => setConfirmRelationship(e.target.checked)}
        />
        Confirmo que trabalhei de verdade com essa pessoa
      </label>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Enviando..." : "Enviar indicação"}
      </Button>
      {error && <p className="text-xs text-orange">{error}</p>}
    </form>
  );
}
