import { createClient } from "@libsql/client";
import { config } from "dotenv";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

config({ path: ".env.local" });
config({ path: ".env" });

const url = process.env.TURSO_DATABASE_URL || "file:local.db";
const authToken = process.env.TURSO_AUTH_TOKEN;
const migrationsDir = "drizzle/migrations";

const client = createClient({ url, authToken });

async function main() {
  if (!existsSync(migrationsDir)) {
    throw new Error("No drizzle/migrations directory found. Run npm run db:generate first.");
  }

  const files = readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  let applied = 0;
  let skipped = 0;

  for (const file of files) {
    const sql = readFileSync(join(migrationsDir, file), "utf8");
    const statements = sql
      .split("--> statement-breakpoint")
      .map((statement) => statement.trim())
      .filter(Boolean);

    for (const statement of statements) {
      try {
        await client.execute(statement);
        applied++;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes("already exists") || message.includes("duplicate column name")) {
          skipped++;
          continue;
        }
        console.error(`Failed while applying ${file}`);
        console.error(statement.slice(0, 240));
        throw error;
      }
    }
  }

  const tables = await client.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by name");
  console.log(`Applied ${applied} statements, skipped ${skipped}.`);
  console.log(`Tables: ${tables.rows.map((row) => row.name).join(", ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
