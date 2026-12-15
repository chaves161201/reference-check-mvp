export type ApplicationStatus = "aplicado" | "entrevista" | "oferta" | "contratado";

export interface Company {
  id: string;
  name: string;
  cnpj: string | null;
  domain: string | null;
}

export interface Profile {
  id: string;
  full_name: string;
  linkedin_url: string | null;
  current_company_id: string | null;
  visible_for_search: boolean;
}

export interface Job {
  id: string;
  company_id: string;
  title: string;
  description: string;
  min_score: number | null;
  is_free_slot: boolean;
  status: "open" | "closed";
}

export interface JobApplication {
  id: string;
  job_id: string;
  candidate_id: string;
  status: ApplicationStatus;
}

export interface Referral {
  id: string;
  referral_request_id: string;
  referrer_id: string;
  candidate_id: string;
  body: string;
  relationship_confirmed_by_referrer: boolean;
  relationship_confirmed_by_candidate: boolean;
}
