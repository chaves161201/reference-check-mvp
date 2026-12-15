import { ApplicationStatus } from "@/lib/types";

const ORDER: ApplicationStatus[] = ["aplicado", "entrevista", "oferta", "contratado"];

export function nextStatus(current: ApplicationStatus): ApplicationStatus | null {
  const i = ORDER.indexOf(current);
  return i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : null;
}
