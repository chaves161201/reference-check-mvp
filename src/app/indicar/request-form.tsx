"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { createReferralRequest } from "./actions";

export function RequestForm({ jobId }: { jobId: string | null }) {
  const [isPending, startTransition] = useTransition();
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await createReferralRequest({ jobId, referrerName: name, referrerContact: contact });
      if (result.error) {
        setError(result.error);
      } else {
        setWhatsappUrl(result.whatsappUrl);
      }
    });
  }

  if (whatsappUrl) {
    return (
      <div className="bg-white rounded-xl p-6">
        <p className="text-ink mb-4">Pedido criado. Manda o convite por WhatsApp:</p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-block h-12 px-6 rounded-[10px] bg-orange text-white text-sm font-semibold leading-[48px]"
        >
          Abrir no WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 flex flex-col gap-4">
      <div>
        <label htmlFor="name" className="text-sm text-ink block mb-1">
          Nome de quem vai indicar
        </label>
        <input
          id="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full h-11 rounded-lg border border-rule px-3 text-sm"
        />
      </div>
      <div>
        <label htmlFor="contact" className="text-sm text-ink block mb-1">
          WhatsApp dessa pessoa
        </label>
        <input
          id="contact"
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="+55 11 90000-0000"
          className="w-full h-11 rounded-lg border border-rule px-3 text-sm"
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Criando..." : "Criar pedido de indicação"}
      </Button>
      {error && <p className="text-xs text-orange">{error}</p>}
    </form>
  );
}
