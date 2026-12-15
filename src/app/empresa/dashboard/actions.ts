"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { ApplicationStatus } from "@/lib/types";

export async function advanceApplication(applicationId: string, newStatus: ApplicationStatus) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("job_applications")
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq("id", applicationId);

  if (error) {
    return { error: error.message };
  }

  // mover pra "contratado" aqui É a confirmação de contratação — não existe etapa separada.
  revalidatePath("/empresa/dashboard");
  return { error: null };
}
