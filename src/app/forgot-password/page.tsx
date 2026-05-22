import Link from "next/link";
import { Mail } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <BrandLogo href="/" priority imageClassName="mx-auto mb-7 h-16" />
        <Card>
          <CardHeader>
            <CardTitle>Reset password</CardTitle>
            <CardDescription>Password reset email delivery is ready to connect to your transactional provider.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input type="email" placeholder="you@asbhi.edu.np" />
            </div>
            <Button className="w-full" type="button">
              Send reset link
            </Button>
            <Link href="/login" className="block text-center text-sm font-semibold text-indigo-600">
              Back to sign in
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
