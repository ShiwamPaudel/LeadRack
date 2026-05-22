import { requireRole } from "@/lib/auth/session";
import { getCountryPerformanceCsv } from "@/server/queries/analytics";

export async function GET() {
  const user = await requireRole(["owner", "admin"]);
  const csv = await getCountryPerformanceCsv(user);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="country-visa-performance.csv"`,
    },
  });
}
