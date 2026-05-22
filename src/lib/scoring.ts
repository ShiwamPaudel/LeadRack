import type { Lead } from "@/lib/db/schema";

type ScoringLead = Partial<Lead> & {
  stageKey?: string | null;
  hasOverdueFollowUp?: boolean;
};

export function calculateLeadScore(lead: ScoringLead) {
  let score = 20;
  const intake = lead.interestedIntake?.toLowerCase() || "";

  if (intake.includes("may 2026") || intake.includes("sep 2026") || intake.includes("nov 2026")) score += 20;
  if (lead.interestedCountry) score += 10;
  if (lead.interestedCourse) score += 10;
  if (lead.phone || lead.email) score += 10;
  if (lead.stageKey === "counseling_done") score += 15;
  if (lead.temperature === "hot" || lead.stageKey === "hot_lead") score += 20;
  if (lead.nextFollowUpAt) score += 10;

  if (lead.lastContactedAt) {
    const sevenDaysAgo = Date.now() - 1000 * 60 * 60 * 24 * 7;
    if (lead.lastContactedAt.getTime() < sevenDaysAgo) score -= 20;
  }

  if (lead.hasOverdueFollowUp) score -= 15;
  if (lead.status === "lost") score -= 40;
  if (lead.status === "dormant") score -= 25;
  if (lead.status === "converted") score = Math.max(score, 90);

  return Math.max(0, Math.min(100, score));
}

export function temperatureFromScore(score: number) {
  if (score >= 80) return "hot";
  if (score >= 50) return "warm";
  return "cold";
}
