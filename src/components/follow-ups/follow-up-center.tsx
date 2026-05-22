"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CalendarClock, CheckCircle2, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { PriorityBadge } from "@/components/shared/badges";
import { formatDateTime } from "@/lib/utils";
import { completeFollowUp, rescheduleFollowUp } from "@/server/actions/leads";

type FollowRow = {
  followUp: { id: string; title: string; type: string; dueAt: Date; notes: string | null; status: string };
  leadId: string;
  leadName: string;
  phone: string;
  priority: string;
  stageName: string;
  assignedToName: string | null;
};

type NoActionRow = { id: string; fullName: string; phone: string; priority: string; stageName: string; assignedToName: string | null };

export function FollowUpCenter({ data }: { data: { dueToday: FollowRow[]; overdue: FollowRow[]; upcoming: FollowRow[]; completed: FollowRow[]; noNextAction: NoActionRow[] } }) {
  return (
    <Tabs
      tabs={[
        { value: "today", label: `Due Today (${data.dueToday.length})`, content: <List rows={data.dueToday} /> },
        { value: "overdue", label: `Overdue (${data.overdue.length})`, content: <List rows={data.overdue} overdue /> },
        { value: "upcoming", label: `Upcoming (${data.upcoming.length})`, content: <List rows={data.upcoming} /> },
        { value: "completed", label: `Completed (${data.completed.length})`, content: <List rows={data.completed} completed /> },
        { value: "noaction", label: `No Next Action (${data.noNextAction.length})`, content: <NoActionList rows={data.noNextAction} /> },
      ]}
    />
  );
}

function List({ rows, overdue = false, completed = false }: { rows: FollowRow[]; overdue?: boolean; completed?: boolean }) {
  if (!rows.length) return <Card><CardContent className="p-8 text-center text-sm text-slate-500">No follow-ups in this queue.</CardContent></Card>;
  return (
    <div className="grid gap-3">
      {rows.map((row) => (
        <FollowCard key={row.followUp.id} row={row} overdue={overdue} completed={completed} />
      ))}
    </div>
  );
}

function FollowCard({ row, overdue, completed }: { row: FollowRow; overdue: boolean; completed: boolean }) {
  const [pending, startTransition] = useTransition();
  const [nextDueAt, setNextDueAt] = useState("");
  const [outcome, setOutcome] = useState("");
  return (
    <Card className={overdue ? "border-rose-200 bg-rose-50/50 dark:border-rose-950 dark:bg-rose-950/20" : ""}>
      <CardContent className="grid gap-4 p-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{row.leadName}</h3>
            <PriorityBadge priority={row.priority} />
            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">{row.followUp.type}</span>
          </div>
          <p className="mt-1 text-sm text-slate-500">{row.phone} · {row.stageName} · {row.assignedToName || "Unassigned"}</p>
          <p className={`mt-2 text-sm font-semibold ${overdue ? "text-rose-700 dark:text-rose-300" : ""}`}>{formatDateTime(row.followUp.dueAt)}</p>
          {row.followUp.notes ? <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{row.followUp.notes}</p> : null}
          {!completed && (
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              <input className="h-10 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-800 dark:bg-slate-950" placeholder="Optional outcome note" value={outcome} onChange={(event) => setOutcome(event.target.value)} />
              <input className="h-10 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-800 dark:bg-slate-950" type="datetime-local" value={nextDueAt} onChange={(event) => setNextDueAt(event.target.value)} />
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <Link href={`/app/leads/${row.leadId}`}><Button variant="outline"><ExternalLink className="h-4 w-4" />Open Lead</Button></Link>
          {!completed && (
            <>
              <Button
                variant="success"
                disabled={pending}
                onClick={() => startTransition(async () => {
                  const result = await completeFollowUp(row.followUp.id, outcome, nextDueAt);
                  if (result.ok) toast.success(result.message);
                  else toast.error(result.message);
                })}
              >
                <CheckCircle2 className="h-4 w-4" />Mark Complete
              </Button>
              <Button
                variant="secondary"
                disabled={pending || !nextDueAt}
                onClick={() => startTransition(async () => {
                  const result = await rescheduleFollowUp(row.followUp.id, nextDueAt);
                  if (result.ok) toast.success(result.message);
                  else toast.error(result.message);
                })}
              >
                <RefreshCw className="h-4 w-4" />Reschedule
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function NoActionList({ rows }: { rows: NoActionRow[] }) {
  if (!rows.length) return <Card><CardContent className="p-8 text-center text-sm text-slate-500">Every active lead has a next action. Nice.</CardContent></Card>;
  return (
    <div className="grid gap-3">
      {rows.map((row) => (
        <Card key={row.id} className="border-amber-200 bg-amber-50/50 dark:border-amber-950 dark:bg-amber-950/20">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{row.fullName}</p>
              <p className="text-sm text-slate-500">{row.phone} · {row.stageName} · {row.assignedToName || "Unassigned"}</p>
            </div>
            <div className="flex gap-2">
              <PriorityBadge priority={row.priority} />
              <Link href={`/app/leads/${row.id}`}><Button variant="outline"><CalendarClock className="h-4 w-4" />Schedule</Button></Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
