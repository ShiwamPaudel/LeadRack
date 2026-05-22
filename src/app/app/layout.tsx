import { eq, and, count } from "drizzle-orm";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { notifications } from "@/lib/db/schema";
import { logoutAction } from "@/server/actions/auth";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (!user) redirect("/login");
  const [{ total }] = await db
    .select({ total: count() })
    .from(notifications)
    .where(and(eq(notifications.organizationId, user.organizationId), eq(notifications.userId, user.id), eq(notifications.isRead, false)));

  return (
    <AppShell user={user} unreadCount={total} logoutAction={logoutAction}>
      {children}
    </AppShell>
  );
}
