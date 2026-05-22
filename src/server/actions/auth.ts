"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { createSession, clearSession } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { DEFAULT_TIMEZONE } from "@/lib/constants/defaults";
import { db } from "@/lib/db/client";
import { memberships, organizations, users } from "@/lib/db/schema";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { id, slugify } from "@/lib/utils";
import { seedOrganizationDefaults } from "./bootstrap";

export type ActionState = { ok: boolean; message: string };

export async function loginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Enter a valid email and password." };

  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase())).limit(1);
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { ok: false, message: "Invalid email or password." };
  }

  const [membership] = await db.select().from(memberships).where(eq(memberships.userId, user.id)).limit(1);
  if (!membership || membership.status !== "active") {
    return { ok: false, message: "Your account is not active." };
  }

  await createSession(user.id, membership.organizationId);
  redirect("/app/dashboard");
}

export async function registerAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Please complete all required fields." };

  const email = parsed.data.email.toLowerCase();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) return { ok: false, message: "An account with this email already exists." };

  const userId = id("user");
  const orgId = id("org");
  const slugBase = slugify(parsed.data.organizationName);
  const slug = `${slugBase}-${orgId.slice(-6)}`;
  const passwordHash = await hashPassword(parsed.data.password);

  await db.insert(users).values({
    id: userId,
    name: parsed.data.name,
    email,
    passwordHash,
  });

  await db.insert(organizations).values({
    id: orgId,
    name: parsed.data.organizationName,
    slug,
    timezone: DEFAULT_TIMEZONE,
    plan: "starter",
  });

  await db.insert(memberships).values({
    id: id("member"),
    organizationId: orgId,
    userId,
    role: "owner",
    status: "active",
  });

  await seedOrganizationDefaults(orgId);
  await createSession(userId, orgId);
  redirect("/app/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}
