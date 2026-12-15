"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function applyToJob(jobId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Faça login pra aplicar." };
  }

  const { error } = await supabase
    .from("job_applications")
    .insert({ job_id: jobId, candidate_id: user.id, status: "aplicado" });

  if (error) {
    // candidatura duplicada não é erro pro usuário, só ignora
    if (error.code !== "23505") {
      return { error: error.message };
    }
  }

  revalidatePath(`/vagas/${jobId}`);
  return { error: null };
}
