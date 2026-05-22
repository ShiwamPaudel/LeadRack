import "server-only";

import { eq } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/lib/db/client";
import { followUps, leads, leadSources, leadStages, users } from "@/lib/db/schema";
import type { SessionUser } from "@/types";

const assignee = alias(users, "analytics_assignee");

export async function getLeadAnalytics(user: SessionUser) {
  const rows = await db
    .select({
      id: leads.id,
      status: leads.status,
      lostReason: leads.lostReason,
      createdAt: leads.createdAt,
      convertedAt: leads.convertedAt,
      interestedCountry: leads.interestedCountry,
      sourceName: leadSources.name,
      stageName: leadStages.name,
      stagePosition: leadStages.position,
      assignedToName: assignee.name,
    })
    .from(leads)
    .innerJoin(leadSources, eq(leadSources.id, leads.sourceId))
    .innerJoin(leadStages, eq(leadStages.id, leads.stageId))
    .leftJoin(assignee, eq(assignee.id, leads.assignedToId))
    .where(eq(leads.organizationId, user.organizationId));
  const followRows = await db.select().from(followUps).where(eq(followUps.organizationId, user.organizationId));

  const bySource = group(rows, (row) => row.sourceName);
  const sourceConversion = bySource.map((item) => ({
    name: item.name,
    leads: item.count,
    conversionRate: Math.round(((rows.filter((row) => row.sourceName === item.name && row.status === "converted").length || 0) / item.count) * 100),
  }));

  const byCounselor = group(rows, (row) => row.assignedToName || "Unassigned");
  const followByCounselor = group(followRows, (row) => rows.find((lead) => lead.id === row.leadId)?.assignedToName || "Unassigned");
  const stageFunnel = group(rows, (row) => row.stageName).map((item) => ({ ...item, fill: "#6366f1" }));
  const lostReasons = group(rows.filter((row) => row.status === "lost"), (row) => row.lostReason || "No reason");
  const monthly = monthlyTrend(rows);
  const countryPerformance = countryStats(rows);

  return {
    bySource,
    sourceConversion,
    byCounselor,
    followByCounselor,
    stageFunnel,
    lostReasons,
    monthly,
    countryPerformance,
    followCompletion: [
      { name: "Completed", value: followRows.filter((row) => row.status === "completed").length },
      { name: "Pending", value: followRows.filter((row) => row.status === "pending").length },
      { name: "Overdue", value: followRows.filter((row) => row.status !== "completed" && row.dueAt < new Date()).length },
    ],
  };
}

export async function getCountryPerformanceCsv(user: SessionUser) {
  const analytics = await getLeadAnalytics(user);
  const header = ["Country", "Total leads", "Visa successes", "Active leads", "Lost leads", "Visa success rate"];
  const lines = analytics.countryPerformance.map((row) =>
    [row.name, row.totalLeads, row.visaSuccesses, row.activeLeads, row.lostLeads, `${row.visaSuccessRate}%`].map(csvCell).join(","),
  );
  return [header.join(","), ...lines].join("\n");
}

function group<T>(rows: T[], pick: (row: T) => string) {
  const map = new Map<string, number>();
  for (const row of rows) map.set(pick(row), (map.get(pick(row)) || 0) + 1);
  return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

function monthlyTrend(rows: { createdAt: Date; status: string }[]) {
  const map = new Map<string, { month: string; leads: number; conversions: number; lost: number }>();
  for (const row of rows) {
    const month = row.createdAt.toLocaleString("en", { month: "short" });
    const current = map.get(month) || { month, leads: 0, conversions: 0, lost: 0 };
    current.leads += 1;
    if (row.status === "converted") current.conversions += 1;
    if (row.status === "lost") current.lost += 1;
    map.set(month, current);
  }
  return [...map.values()];
}

function countryStats(rows: { interestedCountry: string | null; status: string }[]) {
  const map = new Map<string, { name: string; totalLeads: number; visaSuccesses: number; activeLeads: number; lostLeads: number; visaSuccessRate: number }>();
  for (const row of rows) {
    const name = row.interestedCountry || "Not set";
    const current = map.get(name) || { name, totalLeads: 0, visaSuccesses: 0, activeLeads: 0, lostLeads: 0, visaSuccessRate: 0 };
    current.totalLeads += 1;
    if (row.status === "converted") current.visaSuccesses += 1;
    if (row.status === "active") current.activeLeads += 1;
    if (row.status === "lost") current.lostLeads += 1;
    current.visaSuccessRate = Math.round((current.visaSuccesses / current.totalLeads) * 100);
    map.set(name, current);
  }
  return [...map.values()].sort((a, b) => b.totalLeads - a.totalLeads);
}

function csvCell(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
