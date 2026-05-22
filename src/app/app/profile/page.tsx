import { PasswordForm } from "@/components/auth/password-form";
import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div>
      <PageHeader title="Profile" description="Review your account details and update your password." />
      <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <UserAvatar name={user.name} url={user.avatarUrl} size="lg" />
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-slate-500">{user.email}</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
              <p className="text-slate-500">Role</p>
              <p className="mt-1 font-semibold capitalize">{user.role}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
              <p className="text-slate-500">Organization</p>
              <p className="mt-1 font-semibold">{user.organizationName}</p>
            </div>
          </CardContent>
        </Card>
        <PasswordForm />
      </div>
    </div>
  );
}
