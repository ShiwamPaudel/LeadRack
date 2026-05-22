import Link from "next/link";
import { AlertTriangle, BellRing, Flame, Gauge, Target, Timer, TrendingUp, UserPlus, UsersRound } from "lucide-react";
import { BarMetricChart, PieMetricChart, TrendChart } from "@/components/analytics/charts";
import { ChartCard } from "@/components/dashboard/chart-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { PriorityBadge, TemperatureBadge } from "@/components/shared/badges";
import { formatDateTime } from "@/lib/utils";
import { requireUser } from "@/lib/auth/session";
import { getDashboardMetrics } from "@/server/queries/dashboard";

export default async function DashboardPage() {
  const user = await requireUser();
  const metrics = await getDashboardMetrics(user);
  const counselorMode = user.role === "counselor";

  return (
    <div>
      <PageHeader
        title={counselorMode ? "My work queue" : "Dashboard"}
        description={counselorMode ? "Who to call today, which students are overdue, and which hot leads need attention." : "Track lead volume, follow-up discipline, conversion health, and counselor performance."}
        action={
          <Link href="/app/leads/new">
            <Button>
              <UserPlus className="h-4 w-4" />
              Add lead
            </Button>
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title={counselorMode ? "My assigned leads" : "Total leads"} value={metrics.totalLeads} icon={UsersRound} />
        <StatCard title="Follow-ups due today" value={metrics.followUpsDueToday} icon={BellRing} tone="amber" />
        <StatCard title="Overdue follow-ups" value={metrics.overdueFollowUps} icon={AlertTriangle} tone="rose" />
        <StatCard title="Conversion rate" value={`${Math.round(metrics.conversionRate)}%`} icon={Target} tone="emerald" />
        <StatCard title="Hot leads" value={metrics.hotLeads} icon={Flame} tone="rose" />
        <StatCard title="New leads today" value={metrics.newLeadsToday} icon={TrendingUp} tone="indigo" />
        <StatCard title="Avg first response" value={`${metrics.averageFirstResponseTime.toFixed(1)}h`} icon={Timer} tone="slate" />
        <StatCard title="No next action" value={metrics.leadsWithoutNextAction} icon={Gauge} tone="amber" />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <ChartCard title="Monthly lead trend" description="Leads and conversions by month.">
          <TrendChart data={metrics.monthly} />
        </ChartCard>
        <ChartCard title="Lead temperature" description="Hot, warm, and cold lead distribution.">
          <PieMetricChart data={metrics.byTemperature} />
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <ChartCard title="Leads by source">
          <BarMetricChart data={metrics.bySource} />
        </ChartCard>
        <ChartCard title="Leads by stage">
          <BarMetricChart data={metrics.byStage} />
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Recently added leads</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.recent.map((lead) => (
              <Link key={lead.id} href={`/app/leads/${lead.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{lead.fullName}</p>
                  <p className="text-sm text-slate-500">{lead.phone} · {lead.stageName}</p>
                </div>
                <div className="hidden items-center gap-2 sm:flex">
                  <TemperatureBadge temperature={lead.temperature} />
                  <PriorityBadge priority={lead.priority} />
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Counselor leaderboard</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.counselorPerformance.slice(0, 6).map((row) => (
              <div key={row.name} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{row.name}</p>
                  <span className="text-sm text-emerald-600">{row.converted} won</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">{row.leads} leads · {row.overdue} overdue</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <WorkList title="Today’s follow-ups" rows={metrics.dueTodayList} />
        <WorkList title="Overdue follow-ups" rows={metrics.overdueList} overdue />
      </div>
    </div>
  );
}

function WorkList({ title, rows, overdue = false }: { title: string; rows: { id: string; title: string; dueAt: Date; leadId: string }[]; overdue?: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length ? (
          rows.map((row) => (
            <Link key={row.id} href={`/app/leads/${row.leadId}`} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900">
              <span className="font-semibold">{row.title}</span>
              <span className={overdue ? "text-sm font-semibold text-rose-600" : "text-sm text-slate-500"}>{formatDateTime(row.dueAt)}</span>
            </Link>
          ))
        ) : (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-900">No follow-ups in this queue.</p>
        )}
      </CardContent>
    </Card>
  );
}
