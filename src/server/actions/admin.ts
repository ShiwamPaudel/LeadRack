"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireRole, requireUser } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { generateTemporaryPassword } from "@/lib/auth/temporary-password";
import { db } from "@/lib/db/client";
import { leadCountries, leadIntakes, leadSources, leadStages, leads, memberships, organizations, users } from "@/lib/db/schema";
import { id, slugify } from "@/lib/utils";
import type { Role } from "@/types";

type MutationResult = { ok: boolean; message: string };

export async function createLeadSource(formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const name = String(formData.get("name") || "").trim();
  if (!name) return { ok: false, message: "Source name is required." };
  await db.insert(leadSources).values({ id: id("source"), organizationId: user.organizationId, name, color: "#64748b" });
  revalidatePath("/app/settings");
  return { ok: true, message: "Source created." };
}

export async function updateLeadSource(sourceId: string, formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  await db
    .update(leadSources)
    .set({
      name: String(formData.get("name") || "").trim(),
      isActive: formData.get("isActive") !== "off",
    })
    .where(and(eq(leadSources.id, sourceId), eq(leadSources.organizationId, user.organizationId)));
  revalidatePath("/app/settings");
  return { ok: true, message: "Source updated." };
}

export async function deleteLeadSource(sourceId: string): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const containing = await db.select({ id: leads.id }).from(leads).where(and(eq(leads.sourceId, sourceId), eq(leads.organizationId, user.organizationId))).limit(1);
  if (containing.length) return { ok: false, message: "Reassign leads before deleting this source." };
  await db.delete(leadSources).where(and(eq(leadSources.id, sourceId), eq(leadSources.organizationId, user.organizationId)));
  revalidatePath("/app/settings");
  revalidatePath("/app/leads/new");
  return { ok: true, message: "Source deleted." };
}

export async function createStage(formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const name = String(formData.get("name") || "").trim();
  if (!name) return { ok: false, message: "Stage name is required." };
  const current = await db.select().from(leadStages).where(eq(leadStages.organizationId, user.organizationId));
  await db.insert(leadStages).values({
    id: id("stage"),
    organizationId: user.organizationId,
    name,
    key: `${slugify(name)}-${current.length + 1}`,
    position: current.length + 1,
    color: String(formData.get("color") || "#4f46e5"),
    isWon: formData.get("isWon") === "on",
    isLost: formData.get("isLost") === "on",
  });
  revalidatePath("/app/settings");
  return { ok: true, message: "Stage created." };
}

export async function updateStage(stageId: string, formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const position = Number(formData.get("position") || 0);
  const values: Partial<typeof leadStages.$inferInsert> = {
    name: String(formData.get("name") || "").trim(),
    color: String(formData.get("color") || "#4f46e5"),
    isWon: formData.get("isWon") === "on",
    isLost: formData.get("isLost") === "on",
    updatedAt: new Date(),
  };
  if (Number.isFinite(position) && position > 0) values.position = position;
  await db
    .update(leadStages)
    .set(values)
    .where(and(eq(leadStages.id, stageId), eq(leadStages.organizationId, user.organizationId)));
  revalidatePath("/app/settings");
  return { ok: true, message: "Stage updated." };
}

export async function createCountry(formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const name = String(formData.get("name") || "").trim();
  if (!name) return { ok: false, message: "Country name is required." };
  await db.insert(leadCountries).values({ id: id("country"), organizationId: user.organizationId, name, isActive: true });
  revalidatePath("/app/settings");
  return { ok: true, message: "Country added." };
}

export async function updateCountry(countryId: string, formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const name = String(formData.get("name") || "").trim();
  if (!name) return { ok: false, message: "Country name is required." };
  await db
    .update(leadCountries)
    .set({ name, isActive: formData.get("isActive") !== "off", updatedAt: new Date() })
    .where(and(eq(leadCountries.id, countryId), eq(leadCountries.organizationId, user.organizationId)));
  revalidatePath("/app/settings");
  revalidatePath("/app/leads/new");
  return { ok: true, message: "Country updated." };
}

export async function deleteCountry(countryId: string): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  await db.delete(leadCountries).where(and(eq(leadCountries.id, countryId), eq(leadCountries.organizationId, user.organizationId)));
  revalidatePath("/app/settings");
  revalidatePath("/app/leads/new");
  return { ok: true, message: "Country deleted." };
}

export async function createIntake(formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const name = String(formData.get("name") || "").trim();
  if (!name) return { ok: false, message: "Intake name is required." };
  const countryId = String(formData.get("countryId") || "").trim();
  await db.insert(leadIntakes).values({ id: id("intake"), organizationId: user.organizationId, name, countryId: countryId || null, isActive: true });
  revalidatePath("/app/settings");
  return { ok: true, message: "Intake added." };
}

export async function updateIntake(intakeId: string, formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const name = String(formData.get("name") || "").trim();
  if (!name) return { ok: false, message: "Intake name is required." };
  const countryId = String(formData.get("countryId") || "").trim();
  await db
    .update(leadIntakes)
    .set({ name, countryId: countryId || null, isActive: formData.get("isActive") !== "off", updatedAt: new Date() })
    .where(and(eq(leadIntakes.id, intakeId), eq(leadIntakes.organizationId, user.organizationId)));
  revalidatePath("/app/settings");
  revalidatePath("/app/leads/new");
  return { ok: true, message: "Intake updated." };
}

export async function deleteIntake(intakeId: string): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  await db.delete(leadIntakes).where(and(eq(leadIntakes.id, intakeId), eq(leadIntakes.organizationId, user.organizationId)));
  revalidatePath("/app/settings");
  revalidatePath("/app/leads/new");
  return { ok: true, message: "Intake deleted." };
}

export async function reorderStages(stageIds: string[]) {
  const user = await requireRole(["owner", "admin"]);
  for (const [index, stageId] of stageIds.entries()) {
    await db.update(leadStages).set({ position: index + 1 }).where(and(eq(leadStages.id, stageId), eq(leadStages.organizationId, user.organizationId)));
  }
  revalidatePath("/app/settings");
  revalidatePath("/app/pipeline");
  return { ok: true, message: "Stages reordered." };
}

export async function inviteOrCreateUser(formData: FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const role = String(formData.get("role") || "counselor") as Role;
  if (!name || !email) return { ok: false, message: "Name and email are required." };
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const userId = existing?.id || id("user");
  const temporaryPassword = generateTemporaryPassword();
  if (!existing) {
    await db.insert(users).values({
      id: userId,
      name,
      email,
      passwordHash: await hashPassword(temporaryPassword),
    });
  }
  const [membership] = await db.select().from(memberships).where(and(eq(memberships.organizationId, user.organizationId), eq(memberships.userId, userId))).limit(1);
  if (membership) return { ok: false, message: "This user is already in the workspace." };
  await db.insert(memberships).values({ id: id("member"), organizationId: user.organizationId, userId, role, status: "active" });
  revalidatePath("/app/team");
  return { ok: true, message: existing ? "Team member added." : `Team member added. Temporary password: ${temporaryPassword}` };
}

export async function updateUserRole(membershipId: string, roleOrFormData: Role | FormData): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const role = roleOrFormData instanceof FormData ? (String(roleOrFormData.get("role")) as Role) : roleOrFormData;
  await db.update(memberships).set({ role, updatedAt: new Date() }).where(and(eq(memberships.id, membershipId), eq(memberships.organizationId, user.organizationId)));
  revalidatePath("/app/team");
  return { ok: true, message: "Role updated." };
}

export async function disableUser(membershipId: string): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  await db.update(memberships).set({ status: "disabled", updatedAt: new Date() }).where(and(eq(memberships.id, membershipId), eq(memberships.organizationId, user.organizationId)));
  revalidatePath("/app/team");
  return { ok: true, message: "User disabled." };
}

export async function updateOrganization(formData: FormData): Promise<MutationResult> {
  const user = await requireUser();
  if (user.role !== "owner" && user.role !== "admin") return { ok: false, message: "Permission denied." };
  await db
    .update(organizations)
    .set({
      name: String(formData.get("name") || user.organizationName).trim(),
      timezone: String(formData.get("timezone") || "Asia/Kathmandu"),
      logoUrl: String(formData.get("logoUrl") || "") || null,
      updatedAt: new Date(),
    })
    .where(eq(organizations.id, user.organizationId));
  revalidatePath("/app/settings");
  return { ok: true, message: "Organization updated." };
}

export async function deleteStage(stageId: string): Promise<MutationResult> {
  const user = await requireRole(["owner", "admin"]);
  const containing = await db.select({ id: leads.id }).from(leads).where(and(eq(leads.stageId, stageId), eq(leads.organizationId, user.organizationId))).limit(1);
  if (containing.length) return { ok: false, message: "Reassign leads before deleting this stage." };
  await db.delete(leadStages).where(and(eq(leadStages.id, stageId), eq(leadStages.organizationId, user.organizationId)));
  revalidatePath("/app/settings");
  revalidatePath("/app/pipeline");
  return { ok: true, message: "Stage deleted." };
}
