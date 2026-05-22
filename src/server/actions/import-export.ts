"use server";

import Papa from "papaparse";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { leads, leadSources, leadStages } from "@/lib/db/schema";
import { canManage } from "@/lib/permissions";
import { calculateLeadScore, temperatureFromScore } from "@/lib/scoring";
import { id } from "@/lib/utils";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type ImportPreviewRow = {
  fullName: string;
  phone: string;
  email?: string;
  source?: string;
  stage?: string;
  interestedCountry?: string;
  interestedCourse?: string;
  interestedIntake?: string;
  priority?: string;
  duplicate?: boolean;
  error?: string;
};

export async function previewLeadsFromCSV(csv: string) {
  const user = await requireUser();
  if (!canManage(user.role)) return { ok: false, message: "Only owners and admins can import leads.", rows: [] };
  const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true });
  const existing = await db.select({ phone: leads.phone, email: leads.email }).from(leads).where(eq(leads.organizationId, user.organizationId));
  const rows: ImportPreviewRow[] = parsed.data.slice(0, 200).map((row) => {
    const email = row.email || row.Email || "";
    const phone = row.phone || row.Phone || "";
    return {
      fullName: row.fullName || row["Full Name"] || row.name || "",
      phone,
      email,
      source: row.source || "Other",
      stage: row.stage || "New Lead",
      interestedCountry: row.interestedCountry || row.country || "",
      interestedCourse: row.interestedCourse || row.course || "",
      interestedIntake: row.interestedIntake || row.intake || "",
      priority: row.priority || "medium",
      duplicate: existing.some((lead) => lead.phone === phone || (email && lead.email === email)),
      error: !phone || !(row.fullName || row["Full Name"] || row.name) ? "Name and phone are required" : undefined,
    };
  });
  return { ok: true, message: `${rows.length} rows parsed.`, rows };
}

export async function importLeadsFromCSV(csv: string) {
  const user = await requireUser();
  if (!canManage(user.role)) return { ok: false, message: "Only owners and admins can import leads." };
  const preview = await previewLeadsFromCSV(csv);
  if (!preview.ok) return preview;
  const rows = preview.rows.filter((row) => !row.error && !row.duplicate);
  const [sources, stages] = await Promise.all([
    db.select().from(leadSources).where(eq(leadSources.organizationId, user.organizationId)),
    db.select().from(leadStages).where(eq(leadStages.organizationId, user.organizationId)),
  ]);
  const defaultSource = sources.find((source) => source.name === "Other") || sources[0];
  const defaultStage = stages.find((stage) => stage.key === "new_lead") || stages[0];

  for (const row of rows) {
    const source = sources.find((item) => item.name.toLowerCase() === (row.source || "").toLowerCase()) || defaultSource;
    const stage = stages.find((item) => item.name.toLowerCase() === (row.stage || "").toLowerCase()) || defaultStage;
    const score = calculateLeadScore({
      phone: row.phone,
      email: row.email,
      interestedCountry: row.interestedCountry,
      interestedCourse: row.interestedCourse,
      interestedIntake: row.interestedIntake,
      stageKey: stage.key,
    });
    await db.insert(leads).values({
      id: id("lead"),
      organizationId: user.organizationId,
      fullName: row.fullName,
      phone: row.phone,
      email: row.email || null,
      sourceId: source.id,
      stageId: stage.id,
      priority: (["low", "medium", "high", "urgent"].includes(row.priority || "") ? row.priority : "medium") as "low" | "medium" | "high" | "urgent",
      temperature: temperatureFromScore(score),
      leadScore: score,
      interestedCountry: row.interestedCountry || null,
      interestedCourse: row.interestedCourse || null,
      interestedIntake: row.interestedIntake || null,
      createdById: user.id,
    });
  }
  revalidatePath("/app/leads");
  return { ok: true, message: `Imported ${rows.length} leads. Skipped ${preview.rows.length - rows.length} duplicate or invalid rows.` };
}

export async function exportLeadsToCSV() {
  const user = await requireUser();
  const rows = await db
    .select({
      fullName: leads.fullName,
      phone: leads.phone,
      email: leads.email,
      interestedCountry: leads.interestedCountry,
      interestedCourse: leads.interestedCourse,
      interestedIntake: leads.interestedIntake,
      priority: leads.priority,
      temperature: leads.temperature,
      status: leads.status,
    })
    .from(leads)
    .where(and(eq(leads.organizationId, user.organizationId)));
  return Papa.unparse(rows);
}
