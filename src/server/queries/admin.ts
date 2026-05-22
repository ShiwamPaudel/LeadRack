import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { followUps, leadCountries, leadIntakes, leadSources, leadStages, leads, memberships, organizations, users } from "@/lib/db/schema";

export async function getTeam(organizationId: string) {
  return db
    .select({
      membershipId: memberships.id,
      userId: users.id,
      name: users.name,
      email: users.email,
      avatarUrl: users.avatarUrl,
      role: memberships.role,
      status: memberships.status,
      leadCount: sql<number>`count(distinct ${leads.id})`,
      dueFollowUps: sql<number>`sum(case when ${followUps.status} != 'completed' then 1 else 0 end)`,
      conversions: sql<number>`sum(case when ${leads.status} = 'converted' then 1 else 0 end)`,
    })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .leftJoin(leads, and(eq(leads.assignedToId, users.id), eq(leads.organizationId, organizationId)))
    .leftJoin(followUps, and(eq(followUps.assignedToId, users.id), eq(followUps.organizationId, organizationId)))
    .where(eq(memberships.organizationId, organizationId))
    .groupBy(memberships.id, users.id);
}

export async function getSourcesWithStats(organizationId: string) {
  return db
    .select({
      id: leadSources.id,
      name: leadSources.name,
      color: leadSources.color,
      isDefault: leadSources.isDefault,
      isActive: leadSources.isActive,
      leadCount: sql<number>`count(${leads.id})`,
      convertedCount: sql<number>`sum(case when ${leads.status} = 'converted' then 1 else 0 end)`,
    })
    .from(leadSources)
    .leftJoin(leads, and(eq(leads.sourceId, leadSources.id), eq(leads.organizationId, organizationId)))
    .where(eq(leadSources.organizationId, organizationId))
    .groupBy(leadSources.id);
}

export async function getSettingsData(organizationId: string) {
  const [organization, stages, countries, intakes] = await Promise.all([
    db.select().from(organizations).where(eq(organizations.id, organizationId)).limit(1),
    db.select().from(leadStages).where(eq(leadStages.organizationId, organizationId)).orderBy(leadStages.position),
    db.select().from(leadCountries).where(eq(leadCountries.organizationId, organizationId)).orderBy(leadCountries.name),
    db.select().from(leadIntakes).where(eq(leadIntakes.organizationId, organizationId)).orderBy(leadIntakes.name),
  ]);
  const sources = await getSourcesWithStats(organizationId);
  return { organization: organization[0], stages, countries, intakes, sources };
}
