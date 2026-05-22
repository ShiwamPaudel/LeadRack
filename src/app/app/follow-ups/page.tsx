import { BellRing } from "lucide-react";
import { FollowUpCenter } from "@/components/follow-ups/follow-up-center";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth/session";
import { getFollowUpCenter } from "@/server/queries/follow-ups";

export default async function FollowUpsPage() {
  const user = await requireUser();
  const data = await getFollowUpCenter(user);
  return (
    <div>
      <PageHeader title="Follow-up Center" description="Work today’s calls, rescue overdue students, and make sure every active lead has a next action." action={<div className="rounded-2xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"><BellRing className="h-5 w-5" /></div>} />
      <FollowUpCenter data={data} />
    </div>
  );
}
