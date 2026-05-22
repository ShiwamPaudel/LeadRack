import "server-only";

import { and, asc, desc, eq, isNull, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/lib/db/client";
import { canManage } from "@/lib/permissions";
import { followUps, leads, leadStages, users } from "@/lib/db/schema";
import type { SessionUser } from "@/types";

const assignee = alias(users, "follow_assignee");

export async function getFollowUpCenter(user: SessionUser) {
  const now = new Date();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const base: SQL[] = [eq(followUps.organizationId, user.organizationId)];
  if (!canManage(user.role) && user.role !== "viewer") base.push(eq(followUps.assignedToId, user.id));

  const rows = await db
    .select({
      followUp: followUps,
      leadId: leads.id,
      leadName: leads.fullName,
      phone: leads.phone,
      priority: leads.priority,
      status: leads.status,
      nextFollowUpAt: leads.nextFollowUpAt,
      stageName: leadStages.name,
      assignedToName: assignee.name,
      assignedToAvatar: assignee.avatarUrl,
    })
    .from(followUps)
    .innerJoin(leads, eq(leads.id, followUps.leadId))
    .innerJoin(leadStages, eq(leadStages.id, leads.stageId))
    .leftJoin(assignee, eq(assignee.id, followUps.assignedToId))
    .where(and(...base))
    .orderBy(asc(followUps.dueAt));

  const noNextActionConditions: SQL[] = [eq(leads.organizationId, user.organizationId), eq(leads.status, "active")];
  if (!canManage(user.role) && user.role !== "viewer") noNextActionConditions.push(eq(leads.assignedToId, user.id));
  const noNextAction = await db
    .select({
      id: leads.id,
      fullName: leads.fullName,
      phone: leads.phone,
      priority: leads.priority,
      stageName: leadStages.name,
      assignedToName: assignee.name,
      createdAt: leads.createdAt,
    })
    .from(leads)
    .innerJoin(leadStages, eq(leadStages.id, leads.stageId))
    .leftJoin(assignee, eq(assignee.id, leads.assignedToId))
    .where(and(...noNextActionConditions, isNull(leads.nextFollowUpAt)))
    .orderBy(desc(leads.createdAt))
    .limit(30);

  return {
    dueToday: rows.filter((row) => row.followUp.status !== "completed" && row.followUp.dueAt >= start && row.followUp.dueAt < end),
    overdue: rows.filter((row) => row.followUp.status !== "completed" && row.followUp.dueAt < now && row.status !== "converted"),
    upcoming: rows.filter((row) => row.followUp.status !== "completed" && row.followUp.dueAt >= end),
    completed: rows.filter((row) => row.followUp.status === "completed").slice(0, 50),
    noNextAction,
  };
}
