import { Plus, ShieldCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { requireRole } from "@/lib/auth/session";
import { getSettingsData } from "@/server/queries/admin";
import {
  createCountry,
  createIntake,
  createLeadSource,
  createStage,
  deleteCountry,
  deleteIntake,
  deleteLeadSource,
  deleteStage,
  updateCountry,
  updateIntake,
  updateLeadSource,
  updateOrganization,
  updateStage,
} from "@/server/actions/admin";

export default async function SettingsPage() {
  const user = await requireRole(["owner", "admin"]);
  const data = await getSettingsData(user.organizationId);
  return (
    <div>
      <PageHeader title="Settings" description="Configure workspace identity, lead stages, countries, intakes, timezone, permissions, and appearance." />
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
                <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
                  <form
                    action={async (formData) => {
                      "use server";
                      await updateStage(stage.id, formData);
                    }}
                    className="grid gap-3 md:grid-cols-[70px_1fr_90px_auto_auto_auto] md:items-center"
                  >
                    <Input name="position" type="number" min={1} defaultValue={stage.position} />
                    <Input name="name" defaultValue={stage.name} />
                    <Input name="color" type="color" defaultValue={stage.color} />
                    <Label className="flex items-center gap-2"><input type="checkbox" name="isWon" defaultChecked={stage.isWon} /> Won</Label>
                    <Label className="flex items-center gap-2"><input type="checkbox" name="isLost" defaultChecked={stage.isLost} /> Lost</Label>
                    <Button variant="outline" size="sm">Save</Button>
                  </form>
                  <form
                    action={async () => {
                      "use server";
                      await deleteStage(stage.id);
                    }}
                  >
                    <Button variant="destructive" size="icon" aria-label={`Delete ${stage.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Sources</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form
              action={async (formData) => {
                "use server";
                await createLeadSource(formData);
              }}
              className="grid gap-3 sm:grid-cols-[1fr_auto]"
            >
              <Input name="name" placeholder="Website inquiry" />
              <Button><Plus className="h-4 w-4" />Add</Button>
            </form>
            <div className="space-y-3">
              {data.sources.map((source) => (
                <div key={source.id} className="grid gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800 sm:grid-cols-[1fr_auto]">
                  <form
                    action={async (formData) => {
                      "use server";
                      await updateLeadSource(source.id, formData);
                    }}
                    className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]"
                  >
                    <Input name="name" defaultValue={source.name} />
                    <div className="self-center text-sm"><span className="font-semibold">{source.leadCount || 0}</span> leads</div>
                    <Label className="flex items-center gap-2 self-center"><input type="checkbox" name="isActive" defaultChecked={source.isActive} /> Active</Label>
                    <Button variant="outline" size="sm">Save</Button>
                  </form>
                  <form
                    action={async () => {
                      "use server";
                      await deleteLeadSource(source.id);
                    }}
                  >
                    <Button variant="destructive" size="icon" aria-label={`Delete ${source.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Countries</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form
              action={async (formData) => {
                "use server";
                await createCountry(formData);
              }}
              className="grid gap-3 sm:grid-cols-[1fr_auto]"
            >
              <Input name="name" placeholder="Australia" />
              <Button><Plus className="h-4 w-4" />Add</Button>
            </form>
            <div className="space-y-3">
              {data.countries.map((country) => (
                <div key={country.id} className="grid gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800 sm:grid-cols-[1fr_auto]">
                  <form
                    action={async (formData) => {
                      "use server";
                      await updateCountry(country.id, formData);
                    }}
                    className="grid gap-3 sm:grid-cols-[1fr_auto_auto]"
                  >
                    <Input name="name" defaultValue={country.name} />
                    <Label className="flex items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={country.isActive} /> Active</Label>
                    <Button variant="outline" size="sm">Save</Button>
                  </form>
                  <form
                    action={async () => {
                      "use server";
                      await deleteCountry(country.id);
                    }}
                  >
                    <Button variant="destructive" size="icon" aria-label={`Delete ${country.name}`}><Trash2 className="h-4 w-4" /></Button>
                  </form>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Intakes</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form
              action={async (formData) => {
                "use server";
                await createIntake(formData);
              }}
              className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
            >
              <Input name="name" placeholder="Sep 2026" />
              <Select name="countryId" defaultValue="">
                <option value="">All countries</option>
                {data.countries.map((country) => <option key={country.id} value={country.id}>{country.name}</option>)}
              </Select>
              <Button><Plus className="h-4 w-4" />Add</Button>
            </form>
            <div className="space-y-3">
              {data.intakes.map((intake) => (
                <div key={intake.id} className="grid gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800 sm:grid-cols-[1fr_auto]">
                  <form
                    action={async (formData) => {
                      "use server";
                      await updateIntake(intake.id, formData);
                    }}
                    className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]"
                  >
                    <Input name="name" defaultValue={intake.name} />
                    <Select name="countryId" defaultValue={intake.countryId || ""}>
                      <option value="">All countries</option>
                      {data.countries.map((country) => <option key={country.id} value={country.id}>{country.name}</option>)}
                    </Select>
                    <Label className="flex items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={intake.isActive} /> Active</Label>
                    <Button variant="outline" size="sm">Save</Button>
                  </form>
                  <form
                    action={async () => {
                      "use server";
                      await deleteIntake(intake.id);
                    }}
                  >
                    <Button variant="destructive" size="icon" aria-label={`Delete ${intake.name}`}><Trash2 className="h-4 w-4" /></Button>
                  </form>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}
