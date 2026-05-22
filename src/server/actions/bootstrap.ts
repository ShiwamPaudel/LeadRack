"use server";

import { db } from "@/lib/db/client";
import { leadCountries, leadIntakes, leadSources, leadStages } from "@/lib/db/schema";
import { COUNTRIES, DEFAULT_LEAD_SOURCES, DEFAULT_LEAD_STAGES, INTAKES } from "@/lib/constants/defaults";
import { id } from "@/lib/utils";

export async function seedOrganizationDefaults(organizationId: string) {
  await db.insert(leadStages).values(
    DEFAULT_LEAD_STAGES.map((stage, index) => ({
      id: id("stage"),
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

  await db.insert(leadSources).values(
    DEFAULT_LEAD_SOURCES.map(([name, color]) => ({
      id: id("source"),
      organizationId,
      name,
      color,
      isDefault: true,
      isActive: true,
    })),
  );

  await db.insert(leadCountries).values(
    COUNTRIES.map((name) => ({
      id: id("country"),
      organizationId,
      name,
      isActive: true,
    })),
  );

  await db.insert(leadIntakes).values(
    INTAKES.map((name) => ({
      id: id("intake"),
      organizationId,
      name,
      isActive: true,
    })),
  );
}
