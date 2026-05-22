import { LoginForm } from "@/components/auth/auth-forms";
import { BrandLogo } from "@/components/shared/brand-logo";
import { APP_ORGANIZATION_NAME } from "@/lib/constants/organization";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-slate-50 dark:bg-slate-950 lg:grid-cols-[1fr_0.9fr]">
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <BrandLogo href="/" priority imageClassName="mb-7 h-16" />
          <LoginForm />
        </div>
      </section>
      <section className="hidden bg-[radial-gradient(circle_at_top_left,#d9f99d,transparent_34%),linear-gradient(135deg,#064e3b,#0f172a)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="inline-flex w-fit">
          <BrandLogo href="/product" brand="leadrack" priority imageClassName="h-12" />
        </div>
        <div>
          <p className="max-w-xl text-4xl font-bold tracking-normal">{APP_ORGANIZATION_NAME}</p>
          <p className="mt-4 max-w-md text-emerald-50">Student inquiries, counseling follow-ups, team workload, and conversion progress in one focused workspace.</p>
        </div>
      </section>
    </main>
  );
}
