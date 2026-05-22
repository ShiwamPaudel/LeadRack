"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSession, clearSession, requireUser } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { APP_ORGANIZATION_SLUG } from "@/lib/constants/organization";
import { db } from "@/lib/db/client";
import { memberships, organizations, users } from "@/lib/db/schema";
import { loginSchema } from "@/lib/validations/auth";

export type ActionState = { ok: boolean; message: string };

export async function loginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Enter a valid email and password." };

  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase())).limit(1);
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { ok: false, message: "Invalid email or password." };
  }

  const [membership] = await db
    .select({ organizationId: memberships.organizationId })
    .from(memberships)
    .innerJoin(organizations, eq(organizations.id, memberships.organizationId))
    .where(and(eq(memberships.userId, user.id), eq(memberships.status, "active"), eq(organizations.slug, APP_ORGANIZATION_SLUG)))
    .limit(1);
  if (!membership) {
    return { ok: false, message: "Your account is not active." };
  }

  await createSession(user.id, membership.organizationId);
  redirect("/app/dashboard");
}

export async function registerAction(): Promise<ActionState> {
  return { ok: false, message: "Self registration is disabled. Users are provisioned directly in Turso." };
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}

export async function updatePasswordAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const currentUser = await requireUser();
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (newPassword.length < 8) return { ok: false, message: "New password must be at least 8 characters." };
  if (newPassword !== confirmPassword) return { ok: false, message: "New password and confirmation do not match." };

  const [user] = await db.select().from(users).where(eq(users.id, currentUser.id)).limit(1);
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    return { ok: false, message: "Current password is incorrect." };
  }

  await db.update(users).set({ passwordHash: await hashPassword(newPassword), updatedAt: new Date() }).where(eq(users.id, currentUser.id));
  revalidatePath("/app/profile");
  return { ok: true, message: "Password updated." };
}
