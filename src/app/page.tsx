import Link from "next/link";
import { ArrowRight, BarChart3, BellRing, CheckCircle2, KanbanSquare, ShieldCheck, UserRoundCheck, UsersRound, Workflow, type LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features: { title: string; icon: LucideIcon; description: string }[] = [
  { title: "Student lead tracking", icon: UserRoundCheck, description: "Track every inquiry from first contact to conversion." },
  { title: "Follow-up reminders", icon: BellRing, description: "Surface due, overdue, and missing next actions before they cost admissions." },
  { title: "Counselor assignment", icon: UsersRound, description: "Give each counselor a clear daily queue and accountable ownership." },
  { title: "Visual pipeline", icon: KanbanSquare, description: "Move students through education-consultancy-specific stages." },
  { title: "Source tracking", icon: Workflow, description: "See which campaigns and channels produce real conversions." },
  { title: "Conversion analytics", icon: BarChart3, description: "Measure funnel health, counselor performance, and follow-up discipline." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-950 dark:bg-slate-950 dark:text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <BrandLogo href="/" priority imageClassName="h-11" />
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="ghost">Sign in</Button>
          </Link>
          <Link href="/register">
            <Button>Get Started</Button>
          </Link>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,#ddd6fe,transparent_32%),radial-gradient(circle_at_85%_20%,#bfdbfe,transparent_28%)] dark:bg-[radial-gradient(circle_at_20%_10%,#312e81,transparent_30%),radial-gradient(circle_at_85%_20%,#134e4a,transparent_28%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-6 pb-20 pt-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Built for education consultancies
            </Badge>
            <h1 className="mt-6 max-w-3xl text-5xl font-bold tracking-normal sm:text-6xl">Never Miss a Student Follow-up Again</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              LeadRack helps study abroad, visa, and admission counseling teams capture student inquiries, assign counselors, schedule next actions, and convert more leads.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register">
                <Button size="lg">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">
                  View Demo
                </Button>
              </Link>
            </div>
            <div className="mt-8 grid max-w-xl grid-cols-3 gap-4 text-sm text-slate-600 dark:text-slate-300">
              {["Org scoped", "Role aware", "Turso ready"].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {item}
                </div>
              ))}
            </div>
          </div>
          <DashboardPreview />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-normal">Everything a student lead team needs, without the clutter.</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">LeadRack stays focused on leads, follow-ups, counselor accountability, pipelines, and conversion analytics.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, icon: Icon, description }) => (
            <Card key={title} className="transition hover:-translate-y-1 hover:shadow-lg">
              <CardContent className="p-6">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16 dark:bg-slate-900/40">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-bold tracking-normal">How LeadRack works</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">A calm operating rhythm for busy counseling teams.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {["Capture student inquiries", "Assign to counselors", "Track follow-ups", "Convert more students"].map((item, index) => (
              <div key={item} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">{index + 1}</div>
                <p className="font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="rounded-3xl bg-slate-950 p-8 text-white sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <ShieldCheck className="mb-4 h-8 w-8 text-emerald-300" />
              <h2 className="text-3xl font-bold tracking-normal">Built for consultancy owners who need visibility.</h2>
              <p className="mt-3 max-w-2xl text-slate-300">Know who is following up, where leads are getting stuck, which sources convert, and which students need attention today.</p>
            </div>
            <Link href="/register" className="lg:justify-self-end">
              <Button size="lg" className="bg-white text-slate-950 hover:bg-slate-100">
                Start tracking leads
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function DashboardPreview() {
  return (
    <div className="rounded-3xl border border-white/70 bg-white/85 p-3 shadow-2xl shadow-indigo-950/15 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">Today&apos;s follow-ups</p>
            <p className="text-2xl font-bold">28 due</p>
          </div>
          <Badge className="bg-rose-50 text-rose-700">7 overdue</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["Total leads", "842", "bg-indigo-500"],
            ["Hot leads", "64", "bg-rose-500"],
            ["Converted", "118", "bg-emerald-500"],
          ].map(([label, value, color]) => (
            <div key={label} className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
              <div className={`mb-4 h-2 w-12 rounded-full ${color}`} />
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-2xl bg-white p-4 dark:bg-slate-900">
            <p className="mb-3 text-sm font-semibold">Pipeline</p>
            {[72, 55, 38, 24, 16].map((width, index) => (
              <div key={width} className="mb-3">
                <div className="mb-1 h-2 w-20 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${width}%`, opacity: 1 - index * 0.1 }} />
              </div>
            ))}
          </div>
          <div className="rounded-2xl bg-white p-4 dark:bg-slate-900">
            <p className="mb-3 text-sm font-semibold">Counselor queue</p>
            {["Aarav Sharma", "Sushmita Karki", "Nisha Rai"].map((name, index) => (
              <div key={name} className="mb-3 flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
                <span className="text-sm font-semibold">{name}</span>
                <span className="text-xs text-slate-500">{8 - index * 2} calls</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
