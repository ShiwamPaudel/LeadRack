import "server-only";

import { and, count, desc, eq, like, or, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/lib/db/client";
import { canManage } from "@/lib/permissions";
import { followUps, leadActivities, leadNotes, leads, leadSources, leadStages, users } from "@/lib/db/schema";
import type { SessionUser } from "@/types";

const assignee = alias(users, "assignee");
const actor = alias(users, "actor");

export type LeadListFilters = {
  search?: string;
  stageId?: string;
  sourceId?: string;
  assignedToId?: string;
  priority?: string;
  page?: number;
  pageSize?: number;
};

function scopedLeadConditions(user: SessionUser, filters?: LeadListFilters) {
  const conditions: SQL[] = [eq(leads.organizationId, user.organizationId)];
  if (!canManage(user.role) && user.role !== "viewer") conditions.push(eq(leads.assignedToId, user.id));
  if (filters?.search) {
    const term = `%${filters.search}%`;
    conditions.push(or(like(leads.fullName, term), like(leads.phone, term), like(leads.email, term), like(leads.interestedCountry, term), like(leads.interestedCourse, term), like(leads.city, term), like(leadSources.name, term), like(leadStages.name, term))!);
  }
  if (filters?.stageId) conditions.push(eq(leads.stageId, filters.stageId));
  if (filters?.sourceId) conditions.push(eq(leads.sourceId, filters.sourceId));
  if (filters?.assignedToId) conditions.push(eq(leads.assignedToId, filters.assignedToId));
  if (filters?.priority) conditions.push(eq(leads.priority, filters.priority as "low" | "medium" | "high" | "urgent"));
  return conditions;
}

export async function getLeads(user: SessionUser, filters: LeadListFilters = {}) {
  const page = Math.max(1, filters.page || 1);
  const pageSize = Math.min(50, Math.max(10, filters.pageSize || 15));
  const conditions = scopedLeadConditions(user, filters);

  const rows = await db
    .select({
      id: leads.id,
      fullName: leads.fullName,
      phone: leads.phone,
      email: leads.email,
      interestedCountry: leads.interestedCountry,
      interestedCourse: leads.interestedCourse,
      interestedIntake: leads.interestedIntake,
      priority: leads.priority,
      leadScore: leads.leadScore,
      status: leads.status,
      nextFollowUpAt: leads.nextFollowUpAt,
      lastContactedAt: leads.lastContactedAt,
      createdAt: leads.createdAt,
      sourceName: leadSources.name,
      sourceColor: leadSources.color,
      stageId: leadStages.id,
      stageName: leadStages.name,
      stageColor: leadStages.color,
      stageKey: leadStages.key,
      assignedToId: assignee.id,
      assignedToName: assignee.name,
      assignedToAvatar: assignee.avatarUrl,
    })
    .from(leads)
    .innerJoin(leadSources, eq(leadSources.id, leads.sourceId))
    .innerJoin(leadStages, eq(leadStages.id, leads.stageId))
    .leftJoin(assignee, eq(assignee.id, leads.assignedToId))
    .where(and(...conditions))
    .orderBy(desc(leads.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const [{ total }] = await db
    .select({ total: count() })
    .from(leads)
    .innerJoin(leadSources, eq(leadSources.id, leads.sourceId))
    .innerJoin(leadStages, eq(leadStages.id, leads.stageId))
    .where(and(...conditions));
  return { rows, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getLeadById(user: SessionUser, leadId: string) {
  const conditions: SQL[] = [eq(leads.organizationId, user.organizationId), eq(leads.id, leadId)];
  if (!canManage(user.role) && user.role !== "viewer") conditions.push(eq(leads.assignedToId, user.id));

  const [lead] = await db
    .select({
      lead: leads,
      sourceName: leadSources.name,
      sourceColor: leadSources.color,
      stageName: leadStages.name,
      stageKey: leadStages.key,
      stageColor: leadStages.color,
      assignedToName: assignee.name,
      assignedToAvatar: assignee.avatarUrl,
    })
    .from(leads)
    .innerJoin(leadSources, eq(leadSources.id, leads.sourceId))
    .innerJoin(leadStages, eq(leadStages.id, leads.stageId))
    .leftJoin(assignee, eq(assignee.id, leads.assignedToId))
    .where(and(...conditions))
    .limit(1);

  if (!lead) return null;

  const [notes, activities, followUpRows] = await Promise.all([
    db
      .select({ note: leadNotes, userName: users.name, userAvatar: users.avatarUrl })
      .from(leadNotes)
      .innerJoin(users, eq(users.id, leadNotes.userId))
      .where(and(eq(leadNotes.organizationId, user.organizationId), eq(leadNotes.leadId, leadId)))
      .orderBy(desc(leadNotes.isPinned), desc(leadNotes.createdAt)),
    db
      .select({ activity: leadActivities, actorName: actor.name })
      .from(leadActivities)
      .leftJoin(actor, eq(actor.id, leadActivities.actorId))
      .where(and(eq(leadActivities.organizationId, user.organizationId), eq(leadActivities.leadId, leadId)))
      .orderBy(desc(leadActivities.createdAt)),
    db
      .select({ followUp: followUps, assignedToName: assignee.name })
      .from(followUps)
      .leftJoin(assignee, eq(assignee.id, followUps.assignedToId))
      .where(and(eq(followUps.organizationId, user.organizationId), eq(followUps.leadId, leadId)))
      .orderBy(desc(followUps.dueAt)),
  ]);

  return { ...lead, notes, activities, followUps: followUpRows };
}

export async function getDuplicateLead(user: SessionUser, phone: string, email?: string, excludeId?: string) {
  const all = await db
    .select({ id: leads.id, fullName: leads.fullName, phone: leads.phone, email: leads.email })
    .from(leads)
    .where(eq(leads.organizationId, user.organizationId));
  return all.find((lead) => lead.id !== excludeId && (lead.phone === phone || (email && lead.email === email)));
}

export async function getExportableLeads(user: SessionUser) {
  return getLeads(user, { pageSize: 50_000 });
}

export async function getRecentLeads(user: SessionUser, limit = 6) {
  const result = await getLeads(user, { pageSize: limit });
  return result.rows;
}
