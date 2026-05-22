import "server-only";

import { and, eq } from "drizzle-orm";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APP_ORGANIZATION_SLUG } from "@/lib/constants/organization";
import { db } from "@/lib/db/client";
import { memberships, organizations, users } from "@/lib/db/schema";
import type { Role, SessionUser } from "@/types";

const COOKIE_NAME = "leadrack_session";
const encoder = new TextEncoder();

function secret() {
  return encoder.encode(process.env.AUTH_SECRET || "development-secret-change-before-production");
}

export async function createSession(userId: string, organizationId?: string) {
  const token = await new SignJWT({ userId, organizationId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secret());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret());
    const userId = String(payload.userId || "");
    const preferredOrgId = typeof payload.organizationId === "string" ? payload.organizationId : undefined;
    if (!userId) return null;

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        organizationId: organizations.id,
        organizationName: organizations.name,
        role: memberships.role,
      })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .innerJoin(organizations, eq(organizations.id, memberships.organizationId))
      .where(and(eq(users.id, userId), eq(memberships.status, "active"), eq(organizations.slug, APP_ORGANIZATION_SLUG)));

    const row = rows.find((item) => item.organizationId === preferredOrgId) || rows[0];
    if (!row) return null;

    return { ...row, role: row.role as Role };
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(allowed: Role[]) {
  const user = await requireUser();
  if (!allowed.includes(user.role)) redirect("/app/dashboard");
  return user;
}
