import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { config } from "dotenv";
import * as schema from "../drizzle/schema";
import { APP_ORGANIZATION_SLUG } from "../src/lib/constants/organization";
import { generateTemporaryPassword } from "../src/lib/auth/temporary-password";
import type { Role } from "../src/types";

config({ path: ".env.local" });
config({ path: ".env" });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const db = drizzle(client, { schema });

const allowedRoles: Role[] = ["owner", "admin", "counselor", "viewer"];

function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replaceAll("-", "")}`;
}

function arg(name: string) {
  const key = `--${name}`;
  const index = process.argv.indexOf(key);
  if (index === -1) return "";
  return process.argv[index + 1]?.trim() || "";
}

async function main() {
  const name = arg("name");
  const email = arg("email").toLowerCase();
  const providedPassword = arg("password");
  const role = (arg("role") || "counselor") as Role;

  if (!name || !email) {
    throw new Error("Usage: npm run db:user:create -- --name \"Full Name\" --email user@asbhi.edu.np --role admin [--password \"NewPassword@123\"]");
  }

  if (!allowedRoles.includes(role)) {
    throw new Error(`Role must be one of: ${allowedRoles.join(", ")}`);
  }

  const [organization] = await db.select().from(schema.organizations).where(eq(schema.organizations.slug, APP_ORGANIZATION_SLUG)).limit(1);
  if (!organization) {
    throw new Error("Asbhi organization was not found. Run npm run db:reset:asbhi first.");
  }

  const password = providedPassword || generateTemporaryPassword();
  const passwordHash = await bcrypt.hash(password, 12);
  const [existingUser] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  const userId = existingUser?.id || id("user");

  if (existingUser) {
    await db.update(schema.users).set({ name, passwordHash, updatedAt: new Date() }).where(eq(schema.users.id, userId));
  } else {
    await db.insert(schema.users).values({
      id: userId,
      name,
      email,
      passwordHash,
    });
  }

  const [existingMembership] = await db
    .select()
    .from(schema.memberships)
    .where(and(eq(schema.memberships.organizationId, organization.id), eq(schema.memberships.userId, userId)))
    .limit(1);

  if (existingMembership) {
    await db.update(schema.memberships).set({ role, status: "active", updatedAt: new Date() }).where(eq(schema.memberships.id, existingMembership.id));
  } else {
    await db.insert(schema.memberships).values({
      id: id("member"),
      organizationId: organization.id,
      userId,
      role,
      status: "active",
    });
  }

  console.log(existingUser ? "User updated." : "User created.");
  console.log(`Name: ${name}`);
  console.log(`Email: ${email}`);
  console.log(`Role: ${role}`);
  console.log(`Organization: ${organization.name}`);
  if (!providedPassword) console.log(`Temporary password: ${password}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
