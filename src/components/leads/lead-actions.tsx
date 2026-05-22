"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Mail, MessageCircle, Phone, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markLeadConverted } from "@/server/actions/leads";

export function LeadQuickActions({ leadId, phone, email }: { leadId: string; phone: string; email?: string | null }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      <a href={`tel:${phone}`}>
        <Button variant="outline" type="button"><Phone className="h-4 w-4" />Call</Button>
      </a>
      <a href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank">
        <Button variant="outline" type="button"><MessageCircle className="h-4 w-4" />WhatsApp</Button>
      </a>
      {email ? (
        <a href={`mailto:${email}`}>
          <Button variant="outline" type="button"><Mail className="h-4 w-4" />Email</Button>
        </a>
      ) : null}
      <Button
        variant="success"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await markLeadConverted(leadId);
            if (result.ok) toast.success(result.message);
            else toast.error(result.message);
          })
        }
      >
        <Trophy className="h-4 w-4" />
        Mark converted
      </Button>
    </div>
  );
}
