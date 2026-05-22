import { LeadForm } from "@/components/leads/lead-form";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth/session";
import { getLeadOptions } from "@/server/queries/options";

export default async function NewLeadPage() {
  const user = await requireUser();
  const options = await getLeadOptions(user.organizationId);
  return (
    <div>
      <PageHeader title="Add new lead" description="Capture a student inquiry, assign ownership, and schedule the next follow-up immediately." />
      <LeadForm sources={options.sources} stages={options.stages} members={options.members} countries={options.countries} intakes={options.intakes} />
    </div>
  );
}
