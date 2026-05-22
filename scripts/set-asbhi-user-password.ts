import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { config } from "dotenv";
import * as schema from "../drizzle/schema";

config({ path: ".env.local" });
config({ path: ".env" });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const db = drizzle(client, { schema });

function arg(name: string) {
  const key = `--${name}`;
  const index = process.argv.indexOf(key);
  if (index === -1) return "";
  return process.argv[index + 1]?.trim() || "";
}

async function main() {
  const email = arg("email").toLowerCase();
  const password = arg("password");
  if (!email || !password) {
    throw new Error("Usage: npm run db:user:password -- --email user@asbhi.edu.np --password \"NewPassword@123\"");
  }

  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (!user) throw new Error(`No user found for ${email}`);

  await db.update(schema.users).set({ passwordHash: await bcrypt.hash(password, 12), updatedAt: new Date() }).where(eq(schema.users.id, user.id));
  console.log(`Password updated for ${email}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
