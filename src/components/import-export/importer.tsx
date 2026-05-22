"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { previewLeadsFromCSV, importLeadsFromCSV, type ImportPreviewRow } from "@/server/actions/import-export";

export function Importer() {
  const [csv, setCsv] = useState("");
  const [rows, setRows] = useState<ImportPreviewRow[]>([]);
  const [pending, startTransition] = useTransition();

  return (
    <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader><CardTitle>CSV import</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <input
            type="file"
            accept=".csv,text/csv"
            className="block w-full rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              const text = await file.text();
              setCsv(text);
              startTransition(async () => {
                const result = await previewLeadsFromCSV(text);
                if (result.ok) toast.success(result.message);
                else toast.error(result.message);
                setRows(result.rows);
              });
            }}
          />
          <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            Template columns: fullName, phone, email, source, stage, interestedCountry, interestedCourse, interestedIntake, priority.
          </div>
          <div className="flex gap-2">
            <Button
              disabled={!csv || pending}
              onClick={() => startTransition(async () => {
                const result = await importLeadsFromCSV(csv);
                if (result.ok) toast.success(result.message);
                else toast.error(result.message);
              })}
            >
              <Upload className="h-4 w-4" />Import valid rows
            </Button>
            <a href="/api/export/leads"><Button type="button" variant="outline"><Download className="h-4 w-4" />Export leads</Button></a>
          </div>
        </CardContent>
      </Card>
      <Card className="overflow-hidden">
        <CardHeader><CardTitle>Import preview</CardTitle></CardHeader>
        <CardContent>
          <div className="max-h-[560px] overflow-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs uppercase text-slate-500"><tr><th className="p-2">Name</th><th className="p-2">Phone</th><th className="p-2">Source</th><th className="p-2">Stage</th><th className="p-2">Status</th></tr></thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-2 font-semibold">{row.fullName}</td>
                    <td className="p-2">{row.phone}</td>
                    <td className="p-2">{row.source}</td>
                    <td className="p-2">{row.stage}</td>
                    <td className={`p-2 font-semibold ${row.error || row.duplicate ? "text-rose-600" : "text-emerald-600"}`}>{row.error || (row.duplicate ? "Duplicate" : "Ready")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
