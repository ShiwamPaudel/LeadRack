import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { sql } from "drizzle-orm";
import { config } from "dotenv";
import * as schema from "../drizzle/schema";
import { COUNTRIES, DEFAULT_LEAD_SOURCES, DEFAULT_LEAD_STAGES, DEFAULT_TIMEZONE, INTAKES } from "../src/lib/constants/defaults";
import { APP_ORGANIZATION_LOGO_URL, APP_ORGANIZATION_NAME, APP_ORGANIZATION_SLUG } from "../src/lib/constants/organization";

config({ path: ".env.local" });
config({ path: ".env" });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const db = drizzle(client, { schema });

const organizationId = "org_asbhi";
const confirmed = process.argv.includes("--confirm-reset") || process.env.CONFIRM_ASBHI_DB_RESET === "true";

function sourceId(name: string) {
  return `source_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
}

function optionId(prefix: string, name: string) {
  return `${prefix}_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
}

async function main() {
  if (!confirmed) {
    throw new Error("This command deletes all Asbhi data. Re-run with: npm run db:reset:asbhi -- --confirm-reset");
  }

  await db.run(sql`PRAGMA foreign_keys = OFF`);
  for (const table of [
    "audit_logs",
    "notifications",
    "lead_tags",
    "tags",
    "lead_activities",
    "lead_notes",
    "follow_ups",
    "student_notifications",
    "leads",
    "lead_intakes",
    "lead_countries",
    "lead_stages",
    "lead_sources",
    "memberships",
    "organizations",
    "users",
  ]) {
    await db.run(sql.raw(`DELETE FROM ${table}`));
  }
  await db.run(sql`PRAGMA foreign_keys = ON`);

  await db.insert(schema.organizations).values({
    id: organizationId,
    name: APP_ORGANIZATION_NAME,
    slug: APP_ORGANIZATION_SLUG,
    logoUrl: APP_ORGANIZATION_LOGO_URL,
    timezone: DEFAULT_TIMEZONE,
    plan: "growth",
  });

  await db.insert(schema.leadStages).values(
    DEFAULT_LEAD_STAGES.map((stage, index) => ({
      id: `stage_${stage.key}`,
      organizationId,
      name: stage.name,
      key: stage.key,
      position: index + 1,
      color: stage.color,
      isDefault: true,
      isWon: Boolean("isWon" in stage && stage.isWon),
      isLost: Boolean("isLost" in stage && stage.isLost),
    })),
  );

  await db.insert(schema.leadCountries).values(
    COUNTRIES.map((name) => ({
      id: optionId("country", name),
      organizationId,
      name,
      isActive: true,
    })),
  );

  await db.insert(schema.leadIntakes).values(
    INTAKES.map((name) => ({
      id: optionId("intake", name),
      organizationId,
      name,
      isActive: true,
    })),
  );

  await db.insert(schema.leadSources).values(
    DEFAULT_LEAD_SOURCES.map(([name, color]) => ({
      id: sourceId(name),
      organizationId,
      name,
      color,
      isDefault: true,
      isActive: true,
    })),
  );

  console.log("Database reset complete.");
  console.log(`Organization: ${APP_ORGANIZATION_NAME} (${organizationId})`);
  console.log("Users: 0");
  console.log("Leads: 0");
  console.log(`Default stages: ${DEFAULT_LEAD_STAGES.length}`);
  console.log(`Default sources: ${DEFAULT_LEAD_SOURCES.length}`);
  console.log(`Default countries: ${COUNTRIES.length}`);
  console.log(`Default intakes: ${INTAKES.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
