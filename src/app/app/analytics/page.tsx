import { Download } from "lucide-react";
import { BarMetricChart, MultiLineChart, PieMetricChart } from "@/components/analytics/charts";
import { ChartCard } from "@/components/dashboard/chart-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { canManage } from "@/lib/permissions";
import { getLeadAnalytics } from "@/server/queries/analytics";

export default async function AnalyticsPage() {
  const user = await requireUser();
  const analytics = await getLeadAnalytics(user);
  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Source performance, country visa success, counselor discipline, conversion funnel, and lost reason analysis."
        action={
          canManage(user.role) ? (
            <Button asChild variant="outline">
              <a href="/api/export/countries">
                <Download className="h-4 w-4" />
                Export country audit
              </a>
            </Button>
          ) : null
        }
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Lead acquisition by source"><BarMetricChart data={analytics.bySource} /></ChartCard>
        <ChartCard title="Conversion rate by source"><BarMetricChart data={analytics.sourceConversion} y="conversionRate" /></ChartCard>
        <ChartCard title="Visa success rate by country"><BarMetricChart data={analytics.countryPerformance} y="visaSuccessRate" /></ChartCard>
        <CountryAuditTable rows={analytics.countryPerformance} />
        <ChartCard title="Counselor performance"><BarMetricChart data={analytics.byCounselor} /></ChartCard>
        <ChartCard title="Follow-up completion"><PieMetricChart data={analytics.followCompletion} /></ChartCard>
        <ChartCard title="Conversion funnel"><BarMetricChart data={analytics.stageFunnel} /></ChartCard>
        <ChartCard title="Lost reason analysis"><BarMetricChart data={analytics.lostReasons} /></ChartCard>
        <ChartCard title="Monthly leads and conversions"><MultiLineChart data={analytics.monthly} /></ChartCard>
      </div>
    </div>
  );
}

function CountryAuditTable({
  rows,
}: {
  rows: { name: string; totalLeads: number; visaSuccesses: number; activeLeads: number; lostLeads: number; visaSuccessRate: number }[];
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="mb-4">
          <h2 className="font-semibold">Country audit details</h2>
          <p className="text-sm text-slate-500">Live country-level lead and visa success view for audit checks.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Country</th>
                <th className="py-2">Leads</th>
                <th className="py-2">Visa success</th>
                <th className="py-2">Active</th>
                <th className="py-2">Lost</th>
                <th className="py-2">Rate</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-3 font-semibold">{row.name}</td>
                  <td className="py-3">{row.totalLeads}</td>
                  <td className="py-3 text-emerald-600">{row.visaSuccesses}</td>
                  <td className="py-3">{row.activeLeads}</td>
                  <td className="py-3 text-rose-600">{row.lostLeads}</td>
                  <td className="py-3 font-semibold">{row.visaSuccessRate}%</td>
                </tr>
              ))}
              {!rows.length ? (
                <tr>
                  <td className="py-6 text-slate-500" colSpan={6}>No country data yet.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
