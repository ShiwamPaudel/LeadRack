import { LoginForm } from "@/components/auth/auth-forms";
import { BrandLogo } from "@/components/shared/brand-logo";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-slate-50 dark:bg-slate-950 lg:grid-cols-[1fr_0.9fr]">
      <section className="flex items-center justify-center px-6 py-12">
        <LoginForm />
      </section>
      <section className="hidden bg-[radial-gradient(circle_at_top_left,#c4b5fd,transparent_36%),linear-gradient(135deg,#0f172a,#312e81)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <BrandLogo href="/" variant="dark" priority imageClassName="h-12" />
        <div>
          <p className="text-4xl font-bold tracking-normal">Never miss a student follow-up again.</p>
          <p className="mt-4 max-w-md text-indigo-100">See today&apos;s calls, overdue conversations, counselor performance, and conversion progress in one calm workspace.</p>
        </div>
      </section>
    </main>
  );
}
