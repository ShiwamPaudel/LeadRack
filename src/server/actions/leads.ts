"use server";

import { and, asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { auditLogs, followUps, leadActivities, leadNotes, leads, leadStages, notifications, studentNotifications } from "@/lib/db/schema";
import { canEditLead, canManage, canViewLead } from "@/lib/permissions";
import { calculateLeadScore } from "@/lib/scoring";
import { followUpSchema, leadSchema, lostLeadSchema, noteSchema } from "@/lib/validations/lead";
import { id } from "@/lib/utils";
import { getDuplicateLead } from "@/server/queries/leads";

type MutationResult = { ok: boolean; message: string; id?: string };

function emptyToNull(value?: string | null) {
  return value && value.trim() ? value.trim() : null;
}

function parseDate(value?: string | null) {
  return value ? new Date(value) : null;
}

async function addActivity(input: {
  organizationId: string;
  leadId: string;
  actorId?: string | null;
  type: string;
  title: string;
  description?: string | null;
  metadata?: unknown;
}) {
  await db.insert(leadActivities).values({
    id: id("activity"),
    organizationId: input.organizationId,
    leadId: input.leadId,
    actorId: input.actorId,
    type: input.type,
    title: input.title,
    description: input.description,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
  });
}

async function audit(input: { organizationId: string; actorId: string; action: string; entityType: string; entityId: string; metadata?: unknown }) {
  await db.insert(auditLogs).values({
    id: id("audit"),
    organizationId: input.organizationId,
    actorId: input.actorId,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
  });
}

async function queueStudentPipelineNotification(input: {
  organizationId: string;
  organizationName: string;
  leadId: string;
  leadName: string;
  stageId: string;
  recipientEmail?: string | null;
  type: "pipeline_started" | "pipeline_stage_changed";
}) {
  if (!input.recipientEmail) return;
  const stages = await db.select().from(leadStages).where(eq(leadStages.organizationId, input.organizationId)).orderBy(asc(leadStages.position));
  const currentIndex = stages.findIndex((stage) => stage.id === input.stageId);
  const current = stages[currentIndex];
  if (!current) return;
  const upcoming = stages.slice(currentIndex + 1, currentIndex + 4).map((stage) => stage.name);
  const nextSteps = upcoming.length ? upcoming.join(", ") : "Final review by our counseling team";

  await db.insert(studentNotifications).values({
    id: id("student_notification"),
    organizationId: input.organizationId,
    leadId: input.leadId,
    stageId: input.stageId,
    type: input.type,
    recipientEmail: input.recipientEmail,
    subject: `${input.organizationName}: ${current.name}`,
    body: `Hi ${input.leadName}, your application journey is currently at "${current.name}". Upcoming steps: ${nextSteps}.`,
    status: "queued",
  });
}

export async function createLead(formData: FormData): Promise<MutationResult> {
  const user = await requireUser();
  if (user.role === "viewer") return { ok: false, message: "Viewers cannot create leads." };

  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Invalid lead data." };

  const duplicate = await getDuplicateLead(user, parsed.data.phone, parsed.data.email || undefined);
  if (duplicate) return { ok: false, message: `Possible duplicate: ${duplicate.fullName} already uses this phone or email.` };

  const [stage] = await db
    .select({ key: leadStages.key, isWon: leadStages.isWon, isLost: leadStages.isLost })
    .from(leadStages)
    .where(and(eq(leadStages.id, parsed.data.stageId), eq(leadStages.organizationId, user.organizationId)))
    .limit(1);
  if (!stage) return { ok: false, message: "Selected stage does not exist." };

  const now = new Date();
  const nextFollowUpAt = parseDate(parsed.data.nextFollowUpAt);
  const leadId = id("lead");
  const status = stage.isWon ? "converted" : stage.isLost ? "lost" : parsed.data.status;
  const score = calculateLeadScore({ ...parsed.data, status, stageKey: stage.key, nextFollowUpAt });

  await db.insert(leads).values({
    id: leadId,
    organizationId: user.organizationId,
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    email: emptyToNull(parsed.data.email),
    alternatePhone: emptyToNull(parsed.data.alternatePhone),
    sourceId: parsed.data.sourceId,
    stageId: parsed.data.stageId,
    assignedToId: emptyToNull(parsed.data.assignedToId),
    priority: parsed.data.priority,
    leadScore: score,
    interestedCountry: emptyToNull(parsed.data.interestedCountry),
    interestedCourse: emptyToNull(parsed.data.interestedCourse),
    interestedIntake: emptyToNull(parsed.data.interestedIntake),
    currentEducation: emptyToNull(parsed.data.currentEducation),
    academicScore: emptyToNull(parsed.data.academicScore),
    englishTestStatus: emptyToNull(parsed.data.englishTestStatus),
    budgetRange: emptyToNull(parsed.data.budgetRange),
    city: emptyToNull(parsed.data.city),
    address: emptyToNull(parsed.data.address),
    parentName: emptyToNull(parsed.data.parentName),
    parentPhone: emptyToNull(parsed.data.parentPhone),
    message: emptyToNull(parsed.data.message),
    status,
    nextFollowUpAt,
    convertedAt: stage.isWon ? now : null,
    lostAt: stage.isLost ? now : null,
    lostReason: status === "lost" ? parsed.data.lostReason || "Marked lost" : null,
    createdById: user.id,
  });

  await addActivity({ organizationId: user.organizationId, leadId, actorId: user.id, type: "created", title: "Lead created", description: "Student inquiry was added to LeadRack." });
  await queueStudentPipelineNotification({
    organizationId: user.organizationId,
    organizationName: user.organizationName,
    leadId,
    leadName: parsed.data.fullName,
    stageId: parsed.data.stageId,
    recipientEmail: parsed.data.email,
    type: "pipeline_started",
  });

  if (parsed.data.assignedToId) {
    await addActivity({ organizationId: user.organizationId, leadId, actorId: user.id, type: "assigned", title: "Assigned to counselor" });
    await db.insert(notifications).values({
      id: id("notification"),
      organizationId: user.organizationId,
      userId: parsed.data.assignedToId,
      title: "New lead assigned",
      body: `${parsed.data.fullName} was assigned to you.`,
      type: "lead_assigned",
      url: `/app/leads/${leadId}`,
    });
  }

  if (nextFollowUpAt) {
    await db.insert(followUps).values({
      id: id("follow"),
      organizationId: user.organizationId,
      leadId,
      assignedToId: emptyToNull(parsed.data.assignedToId) || user.id,
      createdById: user.id,
      title: parsed.data.followUpTitle || "Initial follow-up",
      type: "call",
      status: "pending",
      dueAt: nextFollowUpAt,
      notes: "Created with lead.",
    });
    await addActivity({ organizationId: user.organizationId, leadId, actorId: user.id, type: "follow_up_created", title: "Follow-up scheduled" });
  }

  await audit({ organizationId: user.organizationId, actorId: user.id, action: "create", entityType: "lead", entityId: leadId });
  revalidatePath("/app/leads");
  revalidatePath("/app/dashboard");
  redirect(`/app/leads/${leadId}`);
}

export async function updateLead(leadId: string, formData: FormData): Promise<MutationResult> {
  const user = await requireUser();
  const [existing] = await db.select().from(leads).where(and(eq(leads.id, leadId), eq(leads.organizationId, user.organizationId))).limit(1);
  if (!existing || !canEditLead(user, existing.assignedToId)) return { ok: false, message: "You do not have permission to update this lead." };
  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Invalid lead data." };

  const duplicate = await getDuplicateLead(user, parsed.data.phone, parsed.data.email || undefined, leadId);
  if (duplicate) return { ok: false, message: `Possible duplicate: ${duplicate.fullName} already uses this phone or email.` };
  const [stage] = await db.select().from(leadStages).where(and(eq(leadStages.id, parsed.data.stageId), eq(leadStages.organizationId, user.organizationId))).limit(1);
  if (!stage) return { ok: false, message: "Selected stage does not exist." };

  const nextFollowUpAt = parseDate(parsed.data.nextFollowUpAt);
  const status = stage.isWon ? "converted" : stage.isLost ? "lost" : parsed.data.status;
  const score = calculateLeadScore({ ...parsed.data, status, stageKey: stage.key, nextFollowUpAt });
  await db
    .update(leads)
    .set({
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: emptyToNull(parsed.data.email),
      alternatePhone: emptyToNull(parsed.data.alternatePhone),
      sourceId: parsed.data.sourceId,
      stageId: parsed.data.stageId,
      assignedToId: emptyToNull(parsed.data.assignedToId),
      priority: parsed.data.priority,
      leadScore: score,
      interestedCountry: emptyToNull(parsed.data.interestedCountry),
      interestedCourse: emptyToNull(parsed.data.interestedCourse),
      interestedIntake: emptyToNull(parsed.data.interestedIntake),
      currentEducation: emptyToNull(parsed.data.currentEducation),
      academicScore: emptyToNull(parsed.data.academicScore),
      englishTestStatus: emptyToNull(parsed.data.englishTestStatus),
      budgetRange: emptyToNull(parsed.data.budgetRange),
      city: emptyToNull(parsed.data.city),
      address: emptyToNull(parsed.data.address),
      parentName: emptyToNull(parsed.data.parentName),
      parentPhone: emptyToNull(parsed.data.parentPhone),
      message: emptyToNull(parsed.data.message),
      status,
      nextFollowUpAt,
      convertedAt: status === "converted" ? existing.convertedAt || new Date() : null,
      lostAt: status === "lost" ? existing.lostAt || new Date() : null,
      lostReason: status === "lost" ? parsed.data.lostReason || existing.lostReason || "Marked lost" : null,
      updatedAt: new Date(),
    })
    .where(and(eq(leads.id, leadId), eq(leads.organizationId, user.organizationId)));

  await addActivity({ organizationId: user.organizationId, leadId, actorId: user.id, type: "updated", title: "Lead updated" });
  if (existing.stageId !== parsed.data.stageId) {
    await queueStudentPipelineNotification({
      organizationId: user.organizationId,
      organizationName: user.organizationName,
      leadId,
      leadName: parsed.data.fullName,
      stageId: parsed.data.stageId,
      recipientEmail: parsed.data.email || existing.email,
      type: "pipeline_stage_changed",
    });
  }
  await audit({ organizationId: user.organizationId, actorId: user.id, action: "update", entityType: "lead", entityId: leadId });
  revalidatePath(`/app/leads/${leadId}`);
  revalidatePath("/app/leads");
  return { ok: true, message: "Lead updated.", id: leadId };
}

export async function deleteLead(leadId: string) {
  const user = await requireUser();
  if (!canManage(user.role)) return { ok: false, message: "Only owners and admins can delete leads." };
  await db.delete(leads).where(and(eq(leads.id, leadId), eq(leads.organizationId, user.organizationId)));
  await audit({ organizationId: user.organizationId, actorId: user.id, action: "delete", entityType: "lead", entityId: leadId });
  revalidatePath("/app/leads");
  redirect("/app/leads");
}

export async function assignLead(leadId: string, assignedToId: string | null) {
  const user = await requireUser();
  const [lead] = await db.select().from(leads).where(and(eq(leads.id, leadId), eq(leads.organizationId, user.organizationId))).limit(1);
  if (!lead || !canEditLead(user, lead.assignedToId)) return { ok: false, message: "Permission denied." };
  await db.update(leads).set({ assignedToId, updatedAt: new Date() }).where(eq(leads.id, leadId));
  await addActivity({ organizationId: user.organizationId, leadId, actorId: user.id, type: "assigned", title: assignedToId ? "Lead assigned" : "Lead unassigned" });
  if (assignedToId) {
    await db.insert(notifications).values({
      id: id("notification"),
      organizationId: user.organizationId,
      userId: assignedToId,
      title: "Lead assigned",
      body: `${lead.fullName} was assigned to you.`,
      type: "lead_assigned",
      url: `/app/leads/${leadId}`,
    });
  }
  revalidatePath("/app/leads");
  revalidatePath(`/app/leads/${leadId}`);
  return { ok: true, message: "Assignment updated." };
}

export async function changeLeadStage(leadId: string, stageId: string, lostReason?: string) {
  const user = await requireUser();
  const [lead] = await db.select().from(leads).where(and(eq(leads.id, leadId), eq(leads.organizationId, user.organizationId))).limit(1);
  if (!lead || !canEditLead(user, lead.assignedToId)) return { ok: false, message: "Permission denied." };
  const [stage] = await db.select().from(leadStages).where(and(eq(leadStages.id, stageId), eq(leadStages.organizationId, user.organizationId))).limit(1);
  if (!stage) return { ok: false, message: "Stage not found." };
  if (stage.isLost && !lostReason) return { ok: false, message: "Lost reason is required." };

  const status = stage.isWon ? "converted" : stage.isLost ? "lost" : stage.key === "dormant" ? "dormant" : "active";
  const score = calculateLeadScore({ ...lead, status, stageKey: stage.key });
  await db
    .update(leads)
    .set({
      stageId,
      status,
      leadScore: score,
      convertedAt: stage.isWon ? new Date() : lead.convertedAt,
      lostAt: stage.isLost ? new Date() : lead.lostAt,
      lostReason: stage.isLost ? lostReason : lead.lostReason,
      updatedAt: new Date(),
    })
    .where(and(eq(leads.id, leadId), eq(leads.organizationId, user.organizationId)));
  await addActivity({ organizationId: user.organizationId, leadId, actorId: user.id, type: "stage_changed", title: `Moved to ${stage.name}` });
  await queueStudentPipelineNotification({
    organizationId: user.organizationId,
    organizationName: user.organizationName,
    leadId,
    leadName: lead.fullName,
    stageId,
    recipientEmail: lead.email,
    type: "pipeline_stage_changed",
  });
  await audit({ organizationId: user.organizationId, actorId: user.id, action: "stage_change", entityType: "lead", entityId: leadId, metadata: { stageId } });
  revalidatePath("/app/pipeline");
  revalidatePath("/app/leads");
  revalidatePath(`/app/leads/${leadId}`);
  return { ok: true, message: "Stage updated." };
}

export async function markLeadConverted(leadId: string) {
  const user = await requireUser();
  const [stage] = await db.select().from(leadStages).where(and(eq(leadStages.organizationId, user.organizationId), eq(leadStages.isWon, true))).limit(1);
  if (!stage) return { ok: false, message: "Converted stage is not configured." };
  return changeLeadStage(leadId, stage.id);
}

export async function markLeadLost(formData: FormData) {
  const user = await requireUser();
  const parsed = lostLeadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Lost reason is required." };
  const [stage] = await db.select().from(leadStages).where(and(eq(leadStages.organizationId, user.organizationId), eq(leadStages.isLost, true))).limit(1);
  if (!stage) return { ok: false, message: "Lost stage is not configured." };
  return changeLeadStage(parsed.data.leadId, stage.id, parsed.data.reason);
}

export async function createFollowUp(formData: FormData) {
  const user = await requireUser();
  const parsed = followUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Invalid follow-up." };
  const [lead] = await db.select().from(leads).where(and(eq(leads.id, parsed.data.leadId), eq(leads.organizationId, user.organizationId))).limit(1);
  if (!lead || !canEditLead(user, lead.assignedToId)) return { ok: false, message: "Permission denied." };
  const dueAt = new Date(parsed.data.dueAt);
  await db.insert(followUps).values({
    id: id("follow"),
    organizationId: user.organizationId,
    leadId: lead.id,
    assignedToId: lead.assignedToId || user.id,
    createdById: user.id,
    title: parsed.data.title,
    type: parsed.data.type,
    dueAt,
    notes: parsed.data.notes,
  });
  await db.update(leads).set({ nextFollowUpAt: dueAt, updatedAt: new Date() }).where(eq(leads.id, lead.id));
  await addActivity({ organizationId: user.organizationId, leadId: lead.id, actorId: user.id, type: "follow_up_created", title: "Follow-up scheduled" });
  revalidatePath(`/app/leads/${lead.id}`);
  revalidatePath("/app/follow-ups");
  return { ok: true, message: "Follow-up scheduled." };
}

export async function completeFollowUp(followUpId: string, outcome?: string, nextDueAt?: string) {
  const user = await requireUser();
  const [follow] = await db.select().from(followUps).where(and(eq(followUps.id, followUpId), eq(followUps.organizationId, user.organizationId))).limit(1);
  if (!follow) return { ok: false, message: "Follow-up not found." };
  const [lead] = await db.select().from(leads).where(and(eq(leads.id, follow.leadId), eq(leads.organizationId, user.organizationId))).limit(1);
  if (!lead || !canEditLead(user, lead.assignedToId)) return { ok: false, message: "Permission denied." };
  const completedAt = new Date();
  await db.update(followUps).set({ status: "completed", completedAt, notes: outcome || follow.notes, updatedAt: completedAt }).where(eq(followUps.id, followUpId));
  await db.update(leads).set({ lastContactedAt: completedAt, firstContactedAt: lead.firstContactedAt || completedAt, nextFollowUpAt: nextDueAt ? new Date(nextDueAt) : null, updatedAt: completedAt }).where(eq(leads.id, lead.id));
  if (outcome) await db.insert(leadNotes).values({ id: id("note"), organizationId: user.organizationId, leadId: lead.id, userId: user.id, body: outcome });
  await addActivity({ organizationId: user.organizationId, leadId: lead.id, actorId: user.id, type: "follow_up_completed", title: "Follow-up completed", description: outcome });
  if (nextDueAt) {
    await db.insert(followUps).values({
      id: id("follow"),
      organizationId: user.organizationId,
      leadId: lead.id,
      assignedToId: lead.assignedToId || user.id,
      createdById: user.id,
      title: "Next follow-up",
      type: follow.type,
      dueAt: new Date(nextDueAt),
      notes: "Scheduled after completing previous follow-up.",
    });
  } else {
    await db.insert(notifications).values({
      id: id("notification"),
      organizationId: user.organizationId,
      userId: lead.assignedToId || user.id,
      title: "No next action set",
      body: `${lead.fullName} has no next follow-up.`,
      type: "no_next_action",
      url: `/app/leads/${lead.id}`,
    });
  }
  revalidatePath("/app/follow-ups");
  revalidatePath(`/app/leads/${lead.id}`);
  return { ok: true, message: nextDueAt ? "Follow-up completed and next action scheduled." : "Follow-up completed. This lead has no next action." };
}

export async function rescheduleFollowUp(followUpId: string, dueAt: string) {
  const user = await requireUser();
  const [follow] = await db.select().from(followUps).where(and(eq(followUps.id, followUpId), eq(followUps.organizationId, user.organizationId))).limit(1);
  if (!follow) return { ok: false, message: "Follow-up not found." };
  const next = new Date(dueAt);
  await db.update(followUps).set({ dueAt: next, status: "pending", updatedAt: new Date() }).where(eq(followUps.id, followUpId));
  await db.update(leads).set({ nextFollowUpAt: next, updatedAt: new Date() }).where(and(eq(leads.id, follow.leadId), eq(leads.organizationId, user.organizationId)));
  await addActivity({ organizationId: user.organizationId, leadId: follow.leadId, actorId: user.id, type: "follow_up_rescheduled", title: "Follow-up rescheduled" });
  revalidatePath("/app/follow-ups");
  return { ok: true, message: "Follow-up rescheduled." };
}

export async function addLeadNote(formData: FormData) {
  const user = await requireUser();
  const parsed = noteSchema.safeParse({ ...Object.fromEntries(formData), isPinned: formData.get("isPinned") === "on" });
  if (!parsed.success) return { ok: false, message: "Write a note before saving." };
  const [lead] = await db.select().from(leads).where(and(eq(leads.id, parsed.data.leadId), eq(leads.organizationId, user.organizationId))).limit(1);
  if (!lead || !canViewLead(user, lead.assignedToId)) return { ok: false, message: "Permission denied." };
  await db.insert(leadNotes).values({ id: id("note"), organizationId: user.organizationId, leadId: lead.id, userId: user.id, body: parsed.data.body, isPinned: parsed.data.isPinned });
  await addActivity({ organizationId: user.organizationId, leadId: lead.id, actorId: user.id, type: "note_added", title: "Note added" });
  revalidatePath(`/app/leads/${lead.id}`);
  return { ok: true, message: "Note added." };
}

export async function bulkDeleteLeads(ids: string[]) {
  const user = await requireUser();
  if (!canManage(user.role)) return { ok: false, message: "Only owners and admins can delete leads." };
  for (const leadId of ids) {
    await db.delete(leads).where(and(eq(leads.id, leadId), eq(leads.organizationId, user.organizationId)));
  }
  revalidatePath("/app/leads");
  return { ok: true, message: `${ids.length} leads deleted.` };
}
