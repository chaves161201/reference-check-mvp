"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function submitReferral(input: {
  requestId: string;
  candidateId: string;
  body: string;
  confirmRelationship: boolean;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Faça login pra responder." };
  }

  const { error: referralError } = await supabase.from("referrals").insert({
    referral_request_id: input.requestId,
    referrer_id: user.id,
    candidate_id: input.candidateId,
    body: input.body,
    relationship_confirmed_by_referrer: input.confirmRelationship,
  });

  if (referralError) {
    return { error: referralError.message };
  }

  await supabase
    .from("referral_requests")
    .update({ status: "respondida", referrer_profile_id: user.id })
    .eq("id", input.requestId);

  revalidatePath(`/indicar/responder/${input.requestId}`);
  return { error: null };
}
