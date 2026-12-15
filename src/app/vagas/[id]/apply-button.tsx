"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { applyToJob } from "./actions";

export function ApplyButton({ jobId }: { jobId: string }) {
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    startTransition(async () => {
      const result = await applyToJob(jobId);
      if (result.error) {
        setError(result.error);
      } else {
        setDone(true);
      }
    });
  }

  if (done) {
    return <p className="text-sm text-ink self-center">Candidatura enviada.</p>;
  }

  return (
    <div>
      <Button onClick={handleClick} disabled={isPending}>
        {isPending ? "Enviando..." : "Aplicar"}
      </Button>
      {error && <p className="text-xs text-orange mt-2">{error}</p>}
    </div>
  );
}
