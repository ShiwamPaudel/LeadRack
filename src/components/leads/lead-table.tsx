"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, flexRender, type ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Download, Eye, Trash2 } from "lucide-react";
import { useMemo, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { SearchInput } from "@/components/shared/search-input";
import { PriorityBadge, SourceBadge, TemperatureBadge } from "@/components/shared/badges";
import { formatDate, followUpLabel } from "@/lib/utils";
import { bulkDeleteLeads, changeLeadStage } from "@/server/actions/leads";

type LeadRow = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  interestedCountry: string | null;
  interestedIntake: string | null;
  priority: string;
  temperature: string;
  leadScore: number;
  nextFollowUpAt: Date | null;
  lastContactedAt: Date | null;
  createdAt: Date;
  sourceName: string;
  sourceColor: string;
  stageName: string;
  stageColor: string;
  assignedToName: string | null;
};

type Option = { id: string; name: string };

export function LeadTable({
  rows,
  total,
  page,
  pageCount,
  sources,
  stages,
  members,
}: {
  rows: LeadRow[];
  total: number;
  page: number;
  pageCount: number;
  sources: Option[];
  stages: Option[];
  members: Option[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.set("page", "1");
    router.push(`/app/leads?${next.toString()}`);
  }

  const columns = useMemo<ColumnDef<LeadRow>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: ({ column }) => (
          <button className="flex items-center gap-1" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
            Student name <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => (
          <Link href={`/app/leads/${row.original.id}`} className="font-semibold text-slate-950 hover:text-indigo-600 dark:text-white">
            {row.original.fullName}
            <span className="block text-xs font-normal text-slate-500">{row.original.email || "No email"}</span>
          </Link>
        ),
      },
      { accessorKey: "phone", header: "Phone" },
      { accessorKey: "interestedCountry", header: "Country", cell: ({ row }) => row.original.interestedCountry || "-" },
      { accessorKey: "interestedIntake", header: "Intake", cell: ({ row }) => row.original.interestedIntake || "-" },
      { accessorKey: "sourceName", header: "Source", cell: ({ row }) => <SourceBadge name={row.original.sourceName} color={row.original.sourceColor} /> },
      { accessorKey: "assignedToName", header: "Counselor", cell: ({ row }) => row.original.assignedToName || "Unassigned" },
      {
        accessorKey: "stageName",
        header: "Stage",
        cell: ({ row }) => (
          <Select
            className="h-8 min-w-44"
            defaultValue={stages.find((stage) => stage.name === row.original.stageName)?.id}
            onChange={(event) => {
              startTransition(async () => {
                const result = await changeLeadStage(row.original.id, event.target.value);
                if (result.ok) toast.success(result.message);
                else toast.error(result.message);
              });
            }}
          >
            {stages.map((stage) => (
              <option key={stage.id} value={stage.id}>{stage.name}</option>
            ))}
          </Select>
        ),
      },
      { accessorKey: "temperature", header: "Temp", cell: ({ row }) => <TemperatureBadge temperature={row.original.temperature} /> },
      { accessorKey: "priority", header: "Priority", cell: ({ row }) => <PriorityBadge priority={row.original.priority} /> },
      { accessorKey: "nextFollowUpAt", header: "Next follow-up", cell: ({ row }) => <span className={!row.original.nextFollowUpAt ? "font-semibold text-amber-600" : ""}>{followUpLabel(row.original.nextFollowUpAt)}</span> },
      { accessorKey: "lastContactedAt", header: "Last contacted", cell: ({ row }) => formatDate(row.original.lastContactedAt) },
      { accessorKey: "createdAt", header: "Created", cell: ({ row }) => formatDate(row.original.createdAt) },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Link href={`/app/leads/${row.original.id}`}>
              <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              disabled={pending}
              onClick={() => {
                if (window.confirm("Delete this lead?")) {
                  startTransition(async () => {
                    const result = await bulkDeleteLeads([row.original.id]);
                    if (result.ok) toast.success(result.message);
                    else toast.error(result.message);
                  });
                }
              }}
            >
              <Trash2 className="h-4 w-4 text-rose-500" />
            </Button>
          </div>
        ),
      },
    ],
    [pending, stages],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({ data: rows, columns, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel() });

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="grid gap-3 lg:grid-cols-[1.2fr_repeat(5,minmax(0,1fr))_auto]">
          <SearchInput defaultValue={params.get("search") || ""} placeholder="Search name, phone, email" onKeyDown={(event) => event.key === "Enter" && setParam("search", event.currentTarget.value)} />
          <Select defaultValue={params.get("stageId") || ""} onChange={(event) => setParam("stageId", event.target.value)}>
            <option value="">All stages</option>
            {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
          </Select>
          <Select defaultValue={params.get("sourceId") || ""} onChange={(event) => setParam("sourceId", event.target.value)}>
            <option value="">All sources</option>
            {sources.map((source) => <option key={source.id} value={source.id}>{source.name}</option>)}
          </Select>
          <Select defaultValue={params.get("assignedToId") || ""} onChange={(event) => setParam("assignedToId", event.target.value)}>
            <option value="">All counselors</option>
            {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </Select>
          <Select defaultValue={params.get("temperature") || ""} onChange={(event) => setParam("temperature", event.target.value)}>
            <option value="">Any temp</option>
            <option value="hot">Hot</option>
            <option value="warm">Warm</option>
            <option value="cold">Cold</option>
          </Select>
          <Select defaultValue={params.get("priority") || ""} onChange={(event) => setParam("priority", event.target.value)}>
            <option value="">Any priority</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
          <a href="/api/export/leads">
            <Button variant="outline" type="button">
              <Download className="h-4 w-4" />
              CSV
            </Button>
          </a>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="px-4 py-3 font-semibold">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>{total} leads · page {page} of {pageCount}</span>
        <div className="flex gap-2">
          <Button variant="outline" disabled={page <= 1} onClick={() => setParam("page", String(page - 1))}>Previous</Button>
          <Button variant="outline" disabled={page >= pageCount} onClick={() => setParam("page", String(page + 1))}>Next</Button>
        </div>
      </div>
    </div>
  );
}
