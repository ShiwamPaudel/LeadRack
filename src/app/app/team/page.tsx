import { UserPlus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { requireRole } from "@/lib/auth/session";
import { getTeam } from "@/server/queries/admin";
import { disableUser, inviteOrCreateUser, updateUserRole } from "@/server/actions/admin";

export default async function TeamPage() {
  const user = await requireRole(["owner", "admin"]);
  const team = await getTeam(user.organizationId);
  return (
    <div>
      <PageHeader title="Team" description="Manage counselor access, roles, and workload visibility." />
      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader><CardTitle>Add team member</CardTitle></CardHeader>
          <CardContent>
            <form
              action={async (formData) => {
                "use server";
                await inviteOrCreateUser(formData);
              }}
              className="space-y-3"
            >
              <Field label="Name"><Input name="name" required /></Field>
              <Field label="Email"><Input name="email" type="email" required /></Field>
              <Field label="Role"><Select name="role" defaultValue="counselor"><option value="admin">Admin</option><option value="counselor">Counselor</option><option value="viewer">Viewer</option></Select></Field>
              <Button className="w-full"><UserPlus className="h-4 w-4" />Add user</Button>
            </form>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900"><tr><th className="p-4">Member</th><th className="p-4">Role</th><th className="p-4">Assigned leads</th><th className="p-4">Due follow-ups</th><th className="p-4">Conversions</th><th className="p-4"></th></tr></thead>
              <tbody>
                {team.map((member) => (
                  <tr key={member.membershipId} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-4"><div className="flex items-center gap-3"><UserAvatar name={member.name} url={member.avatarUrl} size="sm" /><div><p className="font-semibold">{member.name}</p><p className="text-xs text-slate-500">{member.email}</p></div></div></td>
                    <td className="p-4">
                      <form
                        action={async (formData) => {
                          "use server";
                          await updateUserRole(member.membershipId, formData);
                        }}
                      >
                        <Select name="role" defaultValue={member.role} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
                          {["owner", "admin", "counselor", "viewer"].map((role) => <option key={role} value={role}>{role}</option>)}
                        </Select>
                      </form>
                    </td>
                    <td className="p-4">{member.leadCount || 0}</td>
                    <td className="p-4">{member.dueFollowUps || 0}</td>
                    <td className="p-4">{member.conversions || 0}</td>
                    <td className="p-4 text-right">
                      <form
                        action={async () => {
                          "use server";
                          await disableUser(member.membershipId);
                        }}
                      >
                        <Button variant="outline" size="sm">Disable</Button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}
