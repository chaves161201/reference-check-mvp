"use server";

import { createClient } from "@/lib/supabase/server";

export async function createReferralRequest(input: {
  jobId: string | null;
  referrerName: string;
  referrerContact: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Faça login pra pedir uma indicação.", requestId: null, whatsappUrl: null };
  }

  const { data, error } = await supabase
    .from("referral_requests")
    .insert({
      candidate_id: user.id,
      job_id: input.jobId,
      referrer_name: input.referrerName,
      referrer_contact: input.referrerContact,
      direction: "candidate_initiated",
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message ?? "Erro ao criar pedido.", requestId: null, whatsappUrl: null };
  }

  const link = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/indicar/responder/${data.id}`;
  const message = `Oi! Pedi pra você ser minha referência na Reference Check. Topa escrever uma indicação rápida pra mim? ${link}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return { error: null, requestId: data.id, whatsappUrl };
}
