import "server-only";

import { and, desc, eq, ne, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/lib/db/client";
import { canManage } from "@/lib/permissions";
import { followUps, leads, leadSources, leadStages, users } from "@/lib/db/schema";
import type { SessionUser } from "@/types";

const assignee = alias(users, "dashboard_assignee");

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

function scope(user: SessionUser) {
  const conditions: SQL[] = [eq(leads.organizationId, user.organizationId)];
  if (!canManage(user.role) && user.role !== "viewer") conditions.push(eq(leads.assignedToId, user.id));
  return conditions;
}

function percentage(value: number, total: number) {
  return total ? (value / total) * 100 : 0;
}

export async function getDashboardMetrics(user: SessionUser) {
  const { start, end } = todayRange();
  const leadRows = await db
    .select({
      id: leads.id,
      createdAt: leads.createdAt,
      status: leads.status,
      temperature: leads.temperature,
      nextFollowUpAt: leads.nextFollowUpAt,
      firstContactedAt: leads.firstContactedAt,
      sourceName: leadSources.name,
      sourceColor: leadSources.color,
      stageName: leadStages.name,
      stageColor: leadStages.color,
      assignedToId: leads.assignedToId,
      assignedToName: assignee.name,
    })
    .from(leads)
    .innerJoin(leadSources, eq(leadSources.id, leads.sourceId))
    .innerJoin(leadStages, eq(leadStages.id, leads.stageId))
    .leftJoin(assignee, eq(assignee.id, leads.assignedToId))
    .where(and(...scope(user)));

  const followConditions: SQL[] = [eq(followUps.organizationId, user.organizationId), ne(followUps.status, "completed"), ne(followUps.status, "cancelled")];
  if (!canManage(user.role) && user.role !== "viewer") followConditions.push(eq(followUps.assignedToId, user.id));
  const followRows = await db.select().from(followUps).where(and(...followConditions));

  const converted = leadRows.filter((lead) => lead.status === "converted").length;
  const lost = leadRows.filter((lead) => lead.status === "lost").length;
  const total = leadRows.length;
  const todayLeads = leadRows.filter((lead) => lead.createdAt >= start && lead.createdAt < end).length;
  const dueToday = followRows.filter((follow) => follow.dueAt >= start && follow.dueAt < end).length;
  const overdue = followRows.filter((follow) => follow.dueAt < new Date()).length;
  const noNextAction = leadRows.filter((lead) => lead.status === "active" && !lead.nextFollowUpAt).length;
  const firstResponses = leadRows
    .filter((lead) => lead.firstContactedAt)
    .map((lead) => Math.max(0, (lead.firstContactedAt!.getTime() - lead.createdAt.getTime()) / 36e5));

  const bySource = aggregate(leadRows, "sourceName", "sourceColor");
  const byStage = aggregate(leadRows, "stageName", "stageColor");
  const byTemperature = ["hot", "warm", "cold"].map((name) => ({ name, count: leadRows.filter((lead) => lead.temperature === name).length }));
  const monthly = monthlyTrend(leadRows);

  const followDone = await db.select().from(followUps).where(eq(followUps.organizationId, user.organizationId));
  const completionRate = percentage(followDone.filter((follow) => follow.status === "completed").length, followDone.length);

  const counselorPerformance = aggregateCounselors(leadRows, followRows);
  const recent = await db
    .select({
      id: leads.id,
      fullName: leads.fullName,
      phone: leads.phone,
      temperature: leads.temperature,
      priority: leads.priority,
      nextFollowUpAt: leads.nextFollowUpAt,
      stageName: leadStages.name,
      sourceName: leadSources.name,
      assignedToName: assignee.name,
    })
    .from(leads)
    .innerJoin(leadSources, eq(leadSources.id, leads.sourceId))
    .innerJoin(leadStages, eq(leadStages.id, leads.stageId))
    .leftJoin(assignee, eq(assignee.id, leads.assignedToId))
    .where(and(...scope(user)))
    .orderBy(desc(leads.createdAt))
    .limit(6);

  return {
    totalLeads: total,
    newLeadsToday: todayLeads,
    followUpsDueToday: dueToday,
    overdueFollowUps: overdue,
    hotLeads: leadRows.filter((lead) => lead.temperature === "hot").length,
    convertedLeads: converted,
    lostLeads: lost,
    conversionRate: percentage(converted, total),
    averageFirstResponseTime: firstResponses.length ? firstResponses.reduce((sum, hour) => sum + hour, 0) / firstResponses.length : 0,
    leadsWithoutNextAction: noNextAction,
    bySource,
    byStage,
    byTemperature,
    monthly,
    completionRate,
    counselorPerformance,
    recent,
    dueTodayList: followRows.filter((follow) => follow.dueAt >= start && follow.dueAt < end).slice(0, 6),
    overdueList: followRows.filter((follow) => follow.dueAt < new Date()).slice(0, 6),
  };
}

function aggregate<T extends Record<string, unknown>>(rows: T[], labelKey: keyof T, colorKey: keyof T) {
  const map = new Map<string, { name: string; count: number; color: string }>();
  for (const row of rows) {
    const name = String(row[labelKey] || "Unassigned");
    const color = String(row[colorKey] || "#64748b");
    map.set(name, { name, color, count: (map.get(name)?.count || 0) + 1 });
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

function monthlyTrend(rows: { createdAt: Date; status: string }[]) {
  const map = new Map<string, { month: string; leads: number; conversions: number }>();
  for (const row of rows) {
    const month = row.createdAt.toLocaleString("en", { month: "short" });
    const current = map.get(month) || { month, leads: 0, conversions: 0 };
    current.leads += 1;
    if (row.status === "converted") current.conversions += 1;
    map.set(month, current);
  }
  return [...map.values()];
}

function aggregateCounselors(
  leadRows: { assignedToId: string | null; assignedToName: string | null; status: string }[],
  followRows: { assignedToId: string | null; dueAt: Date }[],
) {
  const map = new Map<string, { name: string; leads: number; converted: number; overdue: number }>();
  for (const lead of leadRows) {
    const key = lead.assignedToId || "unassigned";
    const current = map.get(key) || { name: lead.assignedToName || "Unassigned", leads: 0, converted: 0, overdue: 0 };
    current.leads += 1;
    if (lead.status === "converted") current.converted += 1;
    map.set(key, current);
  }
  for (const follow of followRows.filter((row) => row.dueAt < new Date())) {
    const key = follow.assignedToId || "unassigned";
    const current = map.get(key) || { name: "Unassigned", leads: 0, converted: 0, overdue: 0 };
    current.overdue += 1;
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => b.converted - a.converted);
}
