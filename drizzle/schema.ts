import { relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const organizations = sqliteTable(
  "organizations",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    logoUrl: text("logo_url"),
    timezone: text("timezone").notNull().default("Asia/Kathmandu"),
    plan: text("plan").notNull().default("starter"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    slugIdx: uniqueIndex("organizations_slug_idx").on(table.slug),
  }),
);

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    avatarUrl: text("avatar_url"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    emailIdx: uniqueIndex("users_email_idx").on(table.email),
  }),
);

export const memberships = sqliteTable(
  "memberships",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["owner", "admin", "counselor", "viewer"] }).notNull(),
    status: text("status", { enum: ["active", "invited", "disabled"] }).notNull().default("active"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    orgUserIdx: uniqueIndex("memberships_org_user_idx").on(table.organizationId, table.userId),
    userIdx: index("memberships_user_idx").on(table.userId),
    orgIdx: index("memberships_org_idx").on(table.organizationId),
  }),
);

export const leadSources = sqliteTable(
  "lead_sources",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull().default("#4f46e5"),
    isDefault: integer("is_default", { mode: "boolean" }).notNull().default(false),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    orgIdx: index("lead_sources_org_idx").on(table.organizationId),
  }),
);

export const leadStages = sqliteTable(
  "lead_stages",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    key: text("key").notNull(),
    position: integer("position").notNull(),
    color: text("color").notNull().default("#4f46e5"),
    isDefault: integer("is_default", { mode: "boolean" }).notNull().default(false),
    isWon: integer("is_won", { mode: "boolean" }).notNull().default(false),
    isLost: integer("is_lost", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    orgKeyIdx: uniqueIndex("lead_stages_org_key_idx").on(table.organizationId, table.key),
    orgPositionIdx: index("lead_stages_org_position_idx").on(table.organizationId, table.position),
  }),
);

export const leadCountries = sqliteTable(
  "lead_countries",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    orgNameIdx: uniqueIndex("lead_countries_org_name_idx").on(table.organizationId, table.name),
    orgIdx: index("lead_countries_org_idx").on(table.organizationId),
  }),
);

export const leadIntakes = sqliteTable(
  "lead_intakes",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    countryId: text("country_id").references(() => leadCountries.id, { onDelete: "set null" }),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    orgNameIdx: uniqueIndex("lead_intakes_org_name_idx").on(table.organizationId, table.name),
    orgIdx: index("lead_intakes_org_idx").on(table.organizationId),
    countryIdx: index("lead_intakes_country_idx").on(table.countryId),
  }),
);

export const leads = sqliteTable(
  "leads",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    alternatePhone: text("alternate_phone"),
    sourceId: text("source_id").notNull().references(() => leadSources.id),
    stageId: text("stage_id").notNull().references(() => leadStages.id),
    assignedToId: text("assigned_to_id").references(() => users.id),
    priority: text("priority", { enum: ["low", "medium", "high", "urgent"] }).notNull().default("medium"),
    temperature: text("temperature", { enum: ["cold", "warm", "hot"] }).notNull().default("cold"),
    leadScore: integer("lead_score").notNull().default(0),
    interestedCountry: text("interested_country"),
    interestedCourse: text("interested_course"),
    interestedIntake: text("interested_intake"),
    currentEducation: text("current_education"),
    academicScore: text("academic_score"),
    englishTestStatus: text("english_test_status"),
    budgetRange: text("budget_range"),
    city: text("city"),
    address: text("address"),
    parentName: text("parent_name"),
    parentPhone: text("parent_phone"),
    message: text("message"),
    status: text("status", { enum: ["active", "converted", "lost", "dormant"] }).notNull().default("active"),
    nextFollowUpAt: integer("next_follow_up_at", { mode: "timestamp_ms" }),
    lastContactedAt: integer("last_contacted_at", { mode: "timestamp_ms" }),
    firstContactedAt: integer("first_contacted_at", { mode: "timestamp_ms" }),
    convertedAt: integer("converted_at", { mode: "timestamp_ms" }),
    lostAt: integer("lost_at", { mode: "timestamp_ms" }),
    lostReason: text("lost_reason"),
    createdById: text("created_by_id").notNull().references(() => users.id),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    orgIdx: index("leads_org_idx").on(table.organizationId),
    orgStageIdx: index("leads_org_stage_idx").on(table.organizationId, table.stageId),
    orgAssignedIdx: index("leads_org_assigned_idx").on(table.organizationId, table.assignedToId),
    orgNextFollowUpIdx: index("leads_org_next_follow_up_idx").on(table.organizationId, table.nextFollowUpAt),
    duplicatePhoneIdx: index("leads_org_phone_idx").on(table.organizationId, table.phone),
    duplicateEmailIdx: index("leads_org_email_idx").on(table.organizationId, table.email),
  }),
);

export const studentNotifications = sqliteTable(
  "student_notifications",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
    stageId: text("stage_id").references(() => leadStages.id, { onDelete: "set null" }),
    type: text("type").notNull(),
    channel: text("channel").notNull().default("email"),
    recipientEmail: text("recipient_email").notNull(),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    status: text("status", { enum: ["queued", "sent", "failed", "cancelled"] }).notNull().default("queued"),
    sentAt: integer("sent_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    orgStatusIdx: index("student_notifications_org_status_idx").on(table.organizationId, table.status),
    leadIdx: index("student_notifications_lead_idx").on(table.leadId),
  }),
);

export const followUps = sqliteTable(
  "follow_ups",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
    assignedToId: text("assigned_to_id").references(() => users.id),
    createdById: text("created_by_id").notNull().references(() => users.id),
    title: text("title").notNull(),
    type: text("type", { enum: ["call", "whatsapp", "email", "sms", "meeting", "office_visit", "other"] }).notNull(),
    status: text("status", { enum: ["pending", "completed", "overdue", "cancelled"] }).notNull().default("pending"),
    dueAt: integer("due_at", { mode: "timestamp_ms" }).notNull(),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    notes: text("notes"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    orgDueIdx: index("follow_ups_org_due_idx").on(table.organizationId, table.dueAt),
    leadIdx: index("follow_ups_lead_idx").on(table.leadId),
    assigneeIdx: index("follow_ups_assignee_idx").on(table.assignedToId),
  }),
);

export const leadNotes = sqliteTable("lead_notes", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id),
  body: text("body").notNull(),
  isPinned: integer("is_pinned", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const leadActivities = sqliteTable(
  "lead_activities",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
    actorId: text("actor_id").references(() => users.id),
    type: text("type").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    metadata: text("metadata"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    leadIdx: index("lead_activities_lead_idx").on(table.leadId),
    orgIdx: index("lead_activities_org_idx").on(table.organizationId),
  }),
);

export const tags = sqliteTable("tags", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#4f46e5"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const leadTags = sqliteTable("lead_tags", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  tagId: text("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const notifications = sqliteTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    type: text("type").notNull(),
    url: text("url"),
    isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => ({
    userUnreadIdx: index("notifications_user_unread_idx").on(table.organizationId, table.userId, table.isRead),
  }),
);

export const auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  actorId: text("actor_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  metadata: text("metadata"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const usersRelations = relations(users, ({ many }) => ({
  memberships: many(memberships),
  assignedLeads: many(leads),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  memberships: many(memberships),
  sources: many(leadSources),
  stages: many(leadStages),
  leads: many(leads),
}));

export const membershipsRelations = relations(memberships, ({ one }) => ({
  user: one(users, { fields: [memberships.userId], references: [users.id] }),
  organization: one(organizations, { fields: [memberships.organizationId], references: [organizations.id] }),
}));

export const leadsRelations = relations(leads, ({ one, many }) => ({
  organization: one(organizations, { fields: [leads.organizationId], references: [organizations.id] }),
  source: one(leadSources, { fields: [leads.sourceId], references: [leadSources.id] }),
  stage: one(leadStages, { fields: [leads.stageId], references: [leadStages.id] }),
  assignedTo: one(users, { fields: [leads.assignedToId], references: [users.id] }),
  createdBy: one(users, { fields: [leads.createdById], references: [users.id] }),
  followUps: many(followUps),
  notes: many(leadNotes),
  activities: many(leadActivities),
}));

export const followUpsRelations = relations(followUps, ({ one }) => ({
  lead: one(leads, { fields: [followUps.leadId], references: [leads.id] }),
  assignedTo: one(users, { fields: [followUps.assignedToId], references: [users.id] }),
  createdBy: one(users, { fields: [followUps.createdById], references: [users.id] }),
}));

export type Organization = typeof organizations.$inferSelect;
export type User = typeof users.$inferSelect;
export type Membership = typeof memberships.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type LeadSource = typeof leadSources.$inferSelect;
export type LeadStage = typeof leadStages.$inferSelect;
export type LeadCountry = typeof leadCountries.$inferSelect;
export type LeadIntake = typeof leadIntakes.$inferSelect;
export type FollowUp = typeof followUps.$inferSelect;
export type LeadNote = typeof leadNotes.$inferSelect;
export type LeadActivity = typeof leadActivities.$inferSelect;
export type StudentNotification = typeof studentNotifications.$inferSelect;
