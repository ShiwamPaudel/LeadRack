import type { Role, SessionUser } from "@/types";

export function canManage(role: Role) {
  return role === "owner" || role === "admin";
}

export function canEditLead(user: SessionUser, assignedToId?: string | null) {
  if (user.role === "viewer") return false;
  if (canManage(user.role)) return true;
  return user.role === "counselor" && assignedToId === user.id;
}

export function canViewLead(user: SessionUser, assignedToId?: string | null) {
  if (canManage(user.role) || user.role === "viewer") return true;
  return assignedToId === user.id;
}

export function canManageSettings(role: Role) {
  return role === "owner" || role === "admin";
}
