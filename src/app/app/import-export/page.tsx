import { Importer } from "@/components/import-export/importer";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/auth/session";

export default async function ImportExportPage() {
  await requireRole(["owner", "admin"]);
  return (
    <div>
      <PageHeader title="Import / Export" description="Import student lead CSVs, preview duplicates, and export filtered lead records." />
      <Importer />
    </div>
  );
}
