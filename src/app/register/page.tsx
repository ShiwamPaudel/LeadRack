import Link from "next/link";
import { RegisterForm } from "@/components/auth/auth-forms";
import { BrandLogo } from "@/components/shared/brand-logo";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 dark:bg-slate-950">
      <div className="mx-auto mb-8 flex max-w-5xl items-center justify-between">
        <BrandLogo href="/" priority imageClassName="h-11" />
        <Link href="/login" className="text-sm font-semibold text-indigo-600">
          Sign in
        </Link>
      </div>
      <div className="mx-auto flex max-w-5xl items-center justify-center">
        <RegisterForm />
      </div>
    </main>
  );
}
