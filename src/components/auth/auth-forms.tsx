"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, Building2, Lock, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { loginAction, registerAction, type ActionState } from "@/server/actions/auth";

const initialState: ActionState = { ok: true, message: "" };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Sign in to keep every student follow-up on track.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          {!state.ok && <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">{state.message}</div>}
          <Field icon={<Mail className="h-4 w-4" />} label="Email">
            <Input name="email" type="email" autoComplete="email" placeholder="owner@demo.com" required />
          </Field>
          <Field icon={<Lock className="h-4 w-4" />} label="Password">
            <Input name="password" type="password" autoComplete="current-password" placeholder="Password@123" required />
          </Field>
          <Button className="w-full" disabled={pending}>
            {pending ? "Signing in..." : "Sign in"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
        <div className="mt-4 flex items-center justify-between text-sm">
          <Link href="/forgot-password" className="text-slate-500 hover:text-indigo-600">
            Forgot password?
          </Link>
          <Link href="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Create workspace
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Create your LeadRack workspace</CardTitle>
        <CardDescription>Set up an organization, seed your pipeline, and start tracking student inquiries.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          {!state.ok && <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300 sm:col-span-2">{state.message}</div>}
          <Field icon={<User className="h-4 w-4" />} label="Your name">
            <Input name="name" autoComplete="name" required />
          </Field>
          <Field icon={<Mail className="h-4 w-4" />} label="Work email">
            <Input name="email" type="email" autoComplete="email" required />
          </Field>
          <Field icon={<Building2 className="h-4 w-4" />} label="Organization">
            <Input name="organizationName" placeholder="Kathmandu Global Education" required />
          </Field>
          <Field icon={<Lock className="h-4 w-4" />} label="Password">
            <Input name="password" type="password" minLength={8} required />
          </Field>
          <Button className="sm:col-span-2" disabled={pending}>
            {pending ? "Creating workspace..." : "Create workspace"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
        <p className="mt-4 text-sm text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-indigo-600">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        {icon}
        {label}
      </Label>
      {children}
    </div>
  );
}
