import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { leadCountries, leadIntakes, leadSources, leadStages, memberships, users } from "@/lib/db/schema";

export async function getLeadOptions(organizationId: string) {
  const [sources, stages, members, countries, intakes] = await Promise.all([
    db.select().from(leadSources).where(and(eq(leadSources.organizationId, organizationId), eq(leadSources.isActive, true))).orderBy(asc(leadSources.name)),
    db.select().from(leadStages).where(eq(leadStages.organizationId, organizationId)).orderBy(asc(leadStages.position)),
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        role: memberships.role,
      })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(and(eq(memberships.organizationId, organizationId), eq(memberships.status, "active")))
      .orderBy(asc(users.name)),
    db.select().from(leadCountries).where(and(eq(leadCountries.organizationId, organizationId), eq(leadCountries.isActive, true))).orderBy(asc(leadCountries.name)),
    db.select().from(leadIntakes).where(and(eq(leadIntakes.organizationId, organizationId), eq(leadIntakes.isActive, true))).orderBy(asc(leadIntakes.name)),
  ]);

  return { sources, stages, members, countries, intakes };
}
