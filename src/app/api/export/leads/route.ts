import { exportLeadsToCSV } from "@/server/actions/import-export";

export async function GET() {
  const csv = await exportLeadsToCSV();
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=leadrack-leads.csv",
    },
  });
}
