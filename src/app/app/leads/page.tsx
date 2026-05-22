import Link from "next/link";
import { UserPlus } from "lucide-react";
import { LeadTable } from "@/components/leads/lead-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { getLeads } from "@/server/queries/leads";
import { getLeadOptions } from "@/server/queries/options";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const params = await searchParams;
  const [result, options] = await Promise.all([
    getLeads(user, {
      search: params.search,
      stageId: params.stageId,
      sourceId: params.sourceId,
      assignedToId: params.assignedToId,
      temperature: params.temperature,
      priority: params.priority,
      page: Number(params.page || 1),
    }),
    getLeadOptions(user.organizationId),
  ]);

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Search, filter, assign, schedule, and move student leads without losing the next action."
        action={
          <Link href="/app/leads/new">
            <Button>
              <UserPlus className="h-4 w-4" />
              Add new lead
            </Button>
          </Link>
        }
      />
      <LeadTable rows={result.rows} total={result.total} page={result.page} pageCount={result.pageCount} sources={options.sources} stages={options.stages} members={options.members} />
    </div>
  );
}
