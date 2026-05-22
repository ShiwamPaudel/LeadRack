import { BarMetricChart, MultiLineChart, PieMetricChart } from "@/components/analytics/charts";
import { ChartCard } from "@/components/dashboard/chart-card";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth/session";
import { getLeadAnalytics } from "@/server/queries/analytics";

export default async function AnalyticsPage() {
  const user = await requireUser();
  const analytics = await getLeadAnalytics(user);
  return (
    <div>
      <PageHeader title="Analytics" description="Source performance, counselor discipline, conversion funnel, and lost reason analysis." />
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Lead acquisition by source"><BarMetricChart data={analytics.bySource} /></ChartCard>
        <ChartCard title="Conversion rate by source"><BarMetricChart data={analytics.sourceConversion} y="conversionRate" /></ChartCard>
        <ChartCard title="Counselor performance"><BarMetricChart data={analytics.byCounselor} /></ChartCard>
        <ChartCard title="Follow-up completion"><PieMetricChart data={analytics.followCompletion} /></ChartCard>
        <ChartCard title="Conversion funnel"><BarMetricChart data={analytics.stageFunnel} /></ChartCard>
        <ChartCard title="Lost reason analysis"><BarMetricChart data={analytics.lostReasons} /></ChartCard>
        <ChartCard title="Monthly leads and conversions"><MultiLineChart data={analytics.monthly} /></ChartCard>
        <ChartCard title="Hot/warm/cold distribution"><PieMetricChart data={analytics.temperature} /></ChartCard>
      </div>
    </div>
  );
}
