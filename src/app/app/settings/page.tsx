import { Plus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { requireRole } from "@/lib/auth/session";
import { getSettingsData } from "@/server/queries/admin";
import { createStage, updateOrganization, updateStage } from "@/server/actions/admin";

export default async function SettingsPage() {
  const user = await requireRole(["owner", "admin"]);
  const data = await getSettingsData(user.organizationId);
  return (
    <div>
      <PageHeader title="Settings" description="Configure workspace identity, lead stages, timezone, permissions, import/export, and appearance." />
      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Organization profile</CardTitle></CardHeader>
            <CardContent>
              <form
                action={async (formData) => {
                  "use server";
                  await updateOrganization(formData);
                }}
                className="space-y-3"
              >
                <Field label="Organization name"><Input name="name" defaultValue={data.organization?.name} /></Field>
                <Field label="Logo URL"><Input name="logoUrl" defaultValue={data.organization?.logoUrl || ""} /></Field>
                <Field label="Timezone"><Input name="timezone" defaultValue={data.organization?.timezone || "Asia/Kathmandu"} /></Field>
                <Button className="w-full">Save organization</Button>
              </form>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Role permissions</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {["Owner: full access, billing-ready workspace control", "Admin: manage leads, users, dashboards, settings", "Counselor: assigned leads and own follow-ups", "Viewer: read-only dashboards and reports"].map((item) => (
                <div key={item} className="flex gap-2"><ShieldCheck className="h-4 w-4 text-emerald-500" />{item}</div>
              ))}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Add lead stage</CardTitle></CardHeader>
            <CardContent>
              <form
                action={async (formData) => {
                  "use server";
                  await createStage(formData);
                }}
                className="grid gap-3 md:grid-cols-[1fr_90px_auto_auto_auto] md:items-center"
              >
                <Input name="name" placeholder="Visa documents" />
                <Input name="color" type="color" defaultValue="#4f46e5" />
                <Label className="flex items-center gap-2"><input type="checkbox" name="isWon" /> Won</Label>
                <Label className="flex items-center gap-2"><input type="checkbox" name="isLost" /> Lost</Label>
                <Button><Plus className="h-4 w-4" />Add</Button>
              </form>
            </CardContent>
          </Card>
          {data.stages.map((stage) => (
            <Card key={stage.id}>
              <CardContent className="p-4">
                <form
                  action={async (formData) => {
                    "use server";
                    await updateStage(stage.id, formData);
                  }}
                  className="grid gap-3 md:grid-cols-[48px_1fr_90px_auto_auto_auto] md:items-center"
                >
                  <div className="text-sm font-bold text-slate-500">#{stage.position}</div>
                  <Input name="name" defaultValue={stage.name} />
                  <Input name="color" type="color" defaultValue={stage.color} />
                  <Label className="flex items-center gap-2"><input type="checkbox" name="isWon" defaultChecked={stage.isWon} /> Won</Label>
                  <Label className="flex items-center gap-2"><input type="checkbox" name="isLost" defaultChecked={stage.isLost} /> Lost</Label>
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
