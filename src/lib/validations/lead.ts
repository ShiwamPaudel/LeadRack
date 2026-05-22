import { z } from "zod";

export const leadSchema = z
  .object({
    fullName: z.string().min(2, "Full name is required"),
    phone: z.string().min(5, "Phone is required"),
    email: z.string().email().optional().or(z.literal("")),
    alternatePhone: z.string().optional(),
    sourceId: z.string().min(1, "Source is required"),
    stageId: z.string().min(1, "Stage is required"),
    assignedToId: z.string().optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    temperature: z.enum(["cold", "warm", "hot"]),
    interestedCountry: z.string().optional(),
    interestedCourse: z.string().optional(),
    interestedIntake: z.string().optional(),
    currentEducation: z.string().optional(),
    academicScore: z.string().optional(),
    englishTestStatus: z.string().optional(),
    budgetRange: z.string().optional(),
    city: z.string().optional(),
    address: z.string().optional(),
    parentName: z.string().optional(),
    parentPhone: z.string().optional(),
    message: z.string().optional(),
    status: z.enum(["active", "converted", "lost", "dormant"]).default("active"),
    lostReason: z.string().optional(),
    nextFollowUpAt: z.string().optional(),
    followUpType: z.enum(["call", "whatsapp", "email", "sms", "meeting", "office_visit", "other"]).optional(),
    followUpTitle: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.status === "lost" && !value.lostReason) {
      ctx.addIssue({ code: "custom", path: ["lostReason"], message: "Lost reason is required" });
    }
    if (value.followUpType && !value.nextFollowUpAt) {
      ctx.addIssue({ code: "custom", path: ["nextFollowUpAt"], message: "Due date is required when scheduling a follow-up" });
    }
  });

export const noteSchema = z.object({
  leadId: z.string(),
  body: z.string().min(2),
  isPinned: z.boolean().default(false),
});

export const lostLeadSchema = z.object({
  leadId: z.string(),
  reason: z.string().min(2, "Lost reason is required"),
});

export const followUpSchema = z.object({
  leadId: z.string(),
  title: z.string().min(2),
  type: z.enum(["call", "whatsapp", "email", "sms", "meeting", "office_visit", "other"]),
  dueAt: z.string().min(1),
  notes: z.string().optional(),
});
