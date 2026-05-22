export const DEFAULT_TIMEZONE = "Asia/Kathmandu";

export const DEFAULT_LEAD_STAGES = [
  { name: "New Lead", key: "new_lead", color: "#6366f1" },
  { name: "Not Contacted", key: "not_contacted", color: "#64748b" },
  { name: "Contacted", key: "contacted", color: "#0ea5e9" },
  { name: "Counseling Scheduled", key: "counseling_scheduled", color: "#8b5cf6" },
  { name: "Counseling Done", key: "counseling_done", color: "#14b8a6" },
  { name: "Follow-up Required", key: "follow_up_required", color: "#f59e0b" },
  { name: "Hot Lead", key: "hot_lead", color: "#f97316" },
  { name: "Application Started", key: "application_started", color: "#2563eb" },
  { name: "Converted", key: "converted", color: "#10b981", isWon: true },
  { name: "Lost", key: "lost", color: "#e11d48", isLost: true },
  { name: "Dormant", key: "dormant", color: "#475569" },
] as const;

export const DEFAULT_LEAD_SOURCES = [
  ["Facebook Ads", "#2563eb"],
  ["Instagram", "#d946ef"],
  ["TikTok", "#111827"],
  ["Google Ads", "#22c55e"],
  ["Website", "#0ea5e9"],
  ["Walk-in", "#f59e0b"],
  ["Referral", "#10b981"],
  ["Education Fair", "#8b5cf6"],
  ["WhatsApp", "#16a34a"],
  ["Phone Call", "#0284c7"],
  ["Existing Student", "#14b8a6"],
  ["Other", "#64748b"],
] as const;

export const FOLLOW_UP_TYPES = [
  ["call", "Call"],
  ["whatsapp", "WhatsApp"],
  ["email", "Email"],
  ["sms", "SMS"],
  ["meeting", "Meeting"],
  ["office_visit", "Office visit"],
  ["other", "Other"],
] as const;

export const COUNTRIES = ["Australia", "Canada", "UK", "USA", "Japan", "South Korea", "Denmark", "New Zealand"];
export const INTAKES = ["Jan 2026", "Feb 2026", "May 2026", "Sep 2026", "Nov 2026"];
