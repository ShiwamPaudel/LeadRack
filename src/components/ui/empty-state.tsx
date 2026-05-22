import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "./card";

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: React.ReactNode }) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <div className="rounded-2xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-950 dark:text-white">{title}</h3>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
        {action}
      </CardContent>
    </Card>
  );
}
