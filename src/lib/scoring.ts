/**
 * Pontuação da indicação: 70% peso da credibilidade de quem indica,
 * 30% peso da qualidade do texto escrito — regra fixada no documento do produto.
 *
 * Os dois componentes abaixo são heurísticas propositalmente simples para o MVP.
 * Servem para o loop funcionar de ponta a ponta; não são o modelo final de scoring.
 */

export interface ReferralForScoring {
  body: string;
  relationshipConfirmedByReferrer: boolean;
  relationshipConfirmedByCandidate: boolean;
  referrerHasLinkedin: boolean;
}

const REFERRER_WEIGHT = 0.7;
const TEXT_WEIGHT = 0.3;

export function referrerCredibilityScore(referral: ReferralForScoring): number {
  let score = 40; // base: alguém disposto a colocar o nome numa indicação já vale algo

  if (referral.relationshipConfirmedByReferrer && referral.relationshipConfirmedByCandidate) {
    score += 40; // vínculo confirmado dos dois lados é o sinal mais forte que temos hoje
  } else if (referral.relationshipConfirmedByReferrer || referral.relationshipConfirmedByCandidate) {
    score += 15; // só um lado confirmou
  }

  if (referral.referrerHasLinkedin) {
    score += 20; // identidade verificável
  }

  return Math.min(100, score);
}

export function textQualityScore(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  if (wordCount === 0) return 0;
  if (wordCount < 15) return 20;
  if (wordCount < 40) return 55;
  if (wordCount < 80) return 80;
  return 90;
}

export function referralScore(referral: ReferralForScoring): number {
  const credibility = referrerCredibilityScore(referral);
  const text = textQualityScore(referral.body);
  return Math.round(credibility * REFERRER_WEIGHT + text * TEXT_WEIGHT);
}

export function candidateScore(referrals: ReferralForScoring[]): number {
  if (referrals.length === 0) return 0;
  const total = referrals.reduce((sum, r) => sum + referralScore(r), 0);
  return Math.round(total / referrals.length);
}
