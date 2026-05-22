import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function LeadStatusBadge({ status }: { status: string }) {
  const color = status === "converted" ? "emerald" : status === "lost" ? "rose" : status === "dormant" ? "slate" : "indigo";
  return <Badge className={cn("capitalize", palette(color))}>{status}</Badge>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  const color = priority === "urgent" ? "rose" : priority === "high" ? "amber" : priority === "low" ? "slate" : "indigo";
  return <Badge className={cn("capitalize", palette(color))}>{priority}</Badge>;
}

export function TemperatureBadge({ temperature }: { temperature: string }) {
  const color = temperature === "hot" ? "rose" : temperature === "warm" ? "amber" : "sky";
  return <Badge className={cn("capitalize", palette(color))}>{temperature}</Badge>;
}

export function SourceBadge({ name, color }: { name: string; color?: string | null }) {
  return (
    <Badge className="border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color || "#64748b" }} />
      {name}
    </Badge>
  );
}

export function StageBadge({ name, color }: { name: string; color?: string | null }) {
  return (
    <Badge className="text-white" style={{ backgroundColor: color || "#4f46e5" }}>
      {name}
    </Badge>
  );
}

function palette(color: string) {
  const map: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    rose: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    indigo: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
    sky: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
    slate: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };
  return map[color];
}
