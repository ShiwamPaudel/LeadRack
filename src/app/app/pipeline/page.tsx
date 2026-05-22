import { PageHeader } from "@/components/shared/page-header";
import { PipelineBoard } from "@/components/pipeline/pipeline-board";
import { requireUser } from "@/lib/auth/session";
import { getLeads } from "@/server/queries/leads";
import { getLeadOptions } from "@/server/queries/options";

export default async function PipelinePage() {
  const user = await requireUser();
  const [result, options] = await Promise.all([getLeads(user, { pageSize: 500 }), getLeadOptions(user.organizationId)]);
  return (
    <div>
      <PageHeader title="Pipeline" description="Drag student leads across consultancy-specific stages and keep the next action visible." />
      <PipelineBoard stages={options.stages} leads={result.rows} />
    </div>
  );
}
