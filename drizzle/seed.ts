import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { config } from "dotenv";
import * as schema from "./schema";
import { COUNTRIES, DEFAULT_LEAD_SOURCES, DEFAULT_LEAD_STAGES, INTAKES } from "../src/lib/constants/defaults";
import { APP_ORGANIZATION_LOGO_URL, APP_ORGANIZATION_NAME, APP_ORGANIZATION_SLUG } from "../src/lib/constants/organization";
import { calculateLeadScore } from "../src/lib/scoring";

config({ path: ".env.local" });
config({ path: ".env" });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const db = drizzle(client, { schema });

const courses = ["Bachelor of IT", "MBA", "Nursing", "Hospitality Management", "Data Science", "Cybersecurity", "Business Analytics", "Public Health"];
const cities = ["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara", "Biratnagar", "Butwal", "Dharan", "Chitwan", "Hetauda"];
const firstNames = ["Aarav", "Sushmita", "Nisha", "Bikash", "Pratik", "Asmita", "Rojina", "Sagar", "Anisha", "Bibek", "Sandhya", "Nabin", "Kritika", "Manish", "Prabin", "Ritika", "Aayush", "Samjhana", "Roshan", "Milan"];
const lastNames = ["Sharma", "Karki", "Rai", "Gurung", "Tamang", "Shrestha", "Thapa", "Adhikari", "Bhandari", "Maharjan", "Basnet", "Lama", "KC", "Poudel"];
const lostReasons = ["Budget mismatch", "Chose another consultancy", "Visa concern", "Family postponed", "Not reachable", "Country changed"];

function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replaceAll("-", "")}`;
}

function pick<T>(values: T[]) {
  return values[Math.floor(Math.random() * values.length)];
}

function daysFromNow(days: number, hour = 10) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, Math.floor(Math.random() * 4) * 15, 0, 0);
  return date;
}

async function main() {
  await db.run(sql`PRAGMA foreign_keys = OFF`);
  for (const table of [
    "audit_logs",
    "notifications",
    "lead_tags",
    "tags",
    "lead_activities",
    "lead_notes",
    "follow_ups",
    "student_notifications",
    "leads",
    "lead_intakes",
    "lead_countries",
    "lead_stages",
    "lead_sources",
    "memberships",
    "organizations",
    "users",
  ]) {
    await db.run(sql.raw(`DELETE FROM ${table}`));
  }
  await db.run(sql`PRAGMA foreign_keys = ON`);

  const organizationId = "org_demo";
  await db.insert(schema.organizations).values({
    id: organizationId,
    name: APP_ORGANIZATION_NAME,
    slug: APP_ORGANIZATION_SLUG,
    logoUrl: APP_ORGANIZATION_LOGO_URL,
    timezone: "Asia/Kathmandu",
    plan: "growth",
  });

  const passwordHash = await bcrypt.hash("Password@123", 12);
  const team = [
    ["user_owner", "Priya Adhikari", "owner@demo.com", "owner"],
    ["user_admin_1", "Ramesh Shrestha", "admin@demo.com", "admin"],
    ["user_admin_2", "Mina Gurung", "mina.admin@demo.com", "admin"],
    ["user_counselor_1", "Sanjay Karki", "sanjay@demo.com", "counselor"],
    ["user_counselor_2", "Rekha Rai", "rekha@demo.com", "counselor"],
    ["user_counselor_3", "Nirajan Thapa", "nirajan@demo.com", "counselor"],
    ["user_counselor_4", "Puja Lama", "puja@demo.com", "counselor"],
    ["user_counselor_5", "Kabita Basnet", "kabita@demo.com", "counselor"],
  ] as const;

  await db.insert(schema.users).values(team.map(([userId, name, email]) => ({ id: userId, name, email, passwordHash })));
  await db.insert(schema.memberships).values(team.map(([userId, , , role]) => ({ id: id("member"), organizationId, userId, role, status: "active" as const })));

  const stages = DEFAULT_LEAD_STAGES.map((stage, index) => ({
    id: `stage_${stage.key}`,
    organizationId,
    name: stage.name,
    key: stage.key,
    position: index + 1,
    color: stage.color,
    isDefault: true,
    isWon: Boolean("isWon" in stage && stage.isWon),
    isLost: Boolean("isLost" in stage && stage.isLost),
  }));
  const sources = DEFAULT_LEAD_SOURCES.map(([name, color]) => ({
    id: `source_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
    organizationId,
    name,
    color,
    isDefault: true,
    isActive: true,
  }));
  await db.insert(schema.leadStages).values(stages);
  await db.insert(schema.leadSources).values(sources);
  await db.insert(schema.leadCountries).values(
    COUNTRIES.map((name) => ({
      id: `country_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
      organizationId,
      name,
      isActive: true,
    })),
  );
  await db.insert(schema.leadIntakes).values(
    INTAKES.map((name) => ({
      id: `intake_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
      organizationId,
      name,
      isActive: true,
    })),
  );

  const counselors = team.filter((member) => member[3] === "counselor").map((member) => member[0]);
  const leadCount = 120;
  for (let index = 0; index < leadCount; index++) {
    const fullName = `${pick(firstNames)} ${pick(lastNames)}`;
    const stage = pick(stages);
    const source = pick(sources);
    const assignedToId = Math.random() > 0.12 ? pick(counselors) : null;
    const status = (stage.isWon ? "converted" : stage.isLost ? "lost" : stage.key === "dormant" ? "dormant" : "active") as "active" | "converted" | "lost" | "dormant";
    const createdAt = daysFromNow(-Math.floor(Math.random() * 120), 9);
    const hasFollowUp = status === "active" && Math.random() > 0.18;
    const dueOffset = index % 9 === 0 ? -Math.floor(Math.random() * 5) - 1 : index % 5 === 0 ? 0 : Math.floor(Math.random() * 14) + 1;
    const nextFollowUpAt = hasFollowUp ? daysFromNow(dueOffset, 10 + (index % 7)) : null;
    const partial = {
      phone: `+97798${String(10000000 + index * 9173).slice(0, 8)}`,
      email: `${fullName.toLowerCase().replace(/\s+/g, ".")}${index}@example.com`,
      interestedCountry: pick(COUNTRIES as unknown as string[]),
      interestedCourse: pick(courses),
      interestedIntake: pick(INTAKES as unknown as string[]),
      status,
      stageKey: stage.key,
      nextFollowUpAt,
      lastContactedAt: Math.random() > 0.25 ? daysFromNow(-Math.floor(Math.random() * 12), 13) : null,
      hasOverdueFollowUp: Boolean(nextFollowUpAt && nextFollowUpAt < new Date()),
    };
    const score = calculateLeadScore(partial);
    const leadId = id("lead");

    await db.insert(schema.leads).values({
      id: leadId,
      organizationId,
      fullName,
      phone: partial.phone,
      email: partial.email,
      sourceId: source.id,
      stageId: stage.id,
      assignedToId,
      priority: index % 13 === 0 ? "urgent" : index % 5 === 0 ? "high" : index % 4 === 0 ? "low" : "medium",
      leadScore: score,
      interestedCountry: partial.interestedCountry,
      interestedCourse: partial.interestedCourse,
      interestedIntake: partial.interestedIntake,
      currentEducation: pick(["+2 Science", "+2 Management", "Bachelor completed", "Diploma", "A Levels"]),
      academicScore: pick(["3.2 GPA", "3.6 GPA", "68%", "72%", "B+"]),
      englishTestStatus: pick(["IELTS planned", "PTE booked", "No test yet", "IELTS 6.5", "Duolingo planned"]),
      budgetRange: pick(["NPR 15-20L", "NPR 20-30L", "NPR 30-40L", "Scholarship needed"]),
      city: pick(cities),
      address: `${pick(cities)} ward ${Math.ceil(Math.random() * 20)}`,
      parentName: `${pick(firstNames)} ${pick(lastNames)}`,
      parentPhone: `+97797${String(10000000 + index * 1319).slice(0, 8)}`,
      message: "Student is exploring study abroad options and needs counseling on documentation, budget, and intake timeline.",
      status,
      nextFollowUpAt,
      lastContactedAt: partial.lastContactedAt,
      firstContactedAt: partial.lastContactedAt,
      convertedAt: status === "converted" ? daysFromNow(-Math.floor(Math.random() * 20), 12) : null,
      lostAt: status === "lost" ? daysFromNow(-Math.floor(Math.random() * 20), 12) : null,
      lostReason: status === "lost" ? pick(lostReasons) : null,
      createdById: pick(["user_owner", "user_admin_1", "user_admin_2"]),
      createdAt,
      updatedAt: createdAt,
    });

    await db.insert(schema.leadActivities).values({
      id: id("activity"),
      organizationId,
      leadId,
      actorId: assignedToId || "user_admin_1",
      type: "created",
      title: "Lead created",
      description: `${source.name} inquiry captured.`,
      createdAt,
    });

    if (assignedToId) {
      await db.insert(schema.leadActivities).values({
        id: id("activity"),
        organizationId,
        leadId,
        actorId: "user_admin_1",
        type: "assigned",
        title: "Assigned to counselor",
        description: "Counselor ownership was set.",
        createdAt: new Date(createdAt.getTime() + 1000 * 60 * 20),
      });
    }

    if (Math.random() > 0.45) {
      await db.insert(schema.leadNotes).values({
        id: id("note"),
        organizationId,
        leadId,
        userId: assignedToId || "user_admin_1",
        body: pick([
          "Student asked about scholarship possibilities and part-time work rules.",
          "Parent wants a detailed budget breakdown before counseling.",
          "Interested in next available intake and needs document checklist.",
          "Strong candidate; follow up with university shortlist.",
        ]),
        isPinned: Math.random() > 0.85,
        createdAt: new Date(createdAt.getTime() + 1000 * 60 * 60 * 24),
      });
    }

    if (nextFollowUpAt && assignedToId) {
      await db.insert(schema.followUps).values({
        id: id("follow"),
        organizationId,
        leadId,
        assignedToId,
        createdById: "user_admin_1",
        title: pick(["Call about documents", "WhatsApp course shortlist", "Counseling reminder", "Budget discussion", "Parent follow-up"]),
        type: pick(["call", "whatsapp", "email", "meeting", "office_visit"] as const),
        status: Math.random() > 0.82 && nextFollowUpAt < new Date() ? "completed" : "pending",
        dueAt: nextFollowUpAt,
        completedAt: Math.random() > 0.82 && nextFollowUpAt < new Date() ? new Date(nextFollowUpAt.getTime() + 1000 * 60 * 40) : null,
        notes: "Confirm interest level and schedule the next action.",
      });
    }
  }

  await db.insert(schema.notifications).values(
    counselors.map((userId, index) => ({
      id: id("notification"),
      organizationId,
      userId,
      title: index % 2 ? "Follow-up overdue" : "No next action",
      body: index % 2 ? "You have student follow-ups waiting." : "Some active leads need a next action.",
      type: index % 2 ? "follow_up_overdue" : "no_next_action",
      url: "/app/follow-ups",
      isRead: false,
    })),
  );

  console.log(`${APP_ORGANIZATION_NAME} database seeded.`);
  console.log("Owner: owner@demo.com / Password@123");
  console.log("Admin: admin@demo.com / Password@123");
  console.log("Counselor: sanjay@demo.com / Password@123");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
