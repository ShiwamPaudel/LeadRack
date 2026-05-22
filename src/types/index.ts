export type Role = "owner" | "admin" | "counselor" | "viewer";
export type MembershipStatus = "active" | "invited" | "disabled";
export type LeadPriority = "low" | "medium" | "high" | "urgent";
export type LeadTemperature = "cold" | "warm" | "hot";
export type LeadStatus = "active" | "converted" | "lost" | "dormant";
export type FollowUpType = "call" | "whatsapp" | "email" | "sms" | "meeting" | "office_visit" | "other";
export type FollowUpStatus = "pending" | "completed" | "overdue" | "cancelled";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  organizationId: string;
  organizationName: string;
  role: Role;
};
