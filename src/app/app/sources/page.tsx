import { Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { requireRole } from "@/lib/auth/session";
import { getSourcesWithStats } from "@/server/queries/admin";
import { createLeadSource, updateLeadSource } from "@/server/actions/admin";

export default async function SourcesPage() {
  const user = await requireRole(["owner", "admin"]);
  const sources = await getSourcesWithStats(user.organizationId);
  return (
    <div>
      <PageHeader title="Sources" description="Track which campaigns and channels create student leads that convert." />
      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader><CardTitle>Add source</CardTitle></CardHeader>
          <CardContent>
            <form
              action={async (formData) => {
                "use server";
                await createLeadSource(formData);
              }}
              className="space-y-3"
            >
              <Field label="Name"><Input name="name" required /></Field>
              <Field label="Color"><Input name="color" type="color" defaultValue="#4f46e5" /></Field>
              <Button className="w-full"><Plus className="h-4 w-4" />Add source</Button>
            </form>
          </CardContent>
        </Card>
        <div className="grid gap-3">
          {sources.map((source) => (
            <Card key={source.id}>
              <CardContent className="grid gap-3 p-4 md:grid-cols-[1fr_120px_120px_120px] md:items-center">
                <form
                  action={async (formData) => {
                    "use server";
                    await updateLeadSource(source.id, formData);
                  }}
                  className="grid gap-3 md:col-span-4 md:grid-cols-[1fr_90px_120px_120px_120px] md:items-center"
                >
                  <Input name="name" defaultValue={source.name} />
                  <Input name="color" type="color" defaultValue={source.color} />
                  <div className="text-sm"><span className="font-semibold">{source.leadCount || 0}</span> leads</div>
                  <div className="text-sm"><span className="font-semibold text-emerald-600">{source.convertedCount || 0}</span> converted</div>
                  <Button variant="outline" size="sm">Save</Button>
                </form>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}
