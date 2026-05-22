"use client";

import Link from "next/link";
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import { Clock, Phone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PriorityBadge, SourceBadge, TemperatureBadge } from "@/components/shared/badges";
import { followUpLabel } from "@/lib/utils";
import { changeLeadStage } from "@/server/actions/leads";

type Stage = { id: string; name: string; key: string; color: string; isLost: boolean };
type LeadCard = {
  id: string;
  fullName: string;
  phone: string;
  interestedCountry: string | null;
  priority: string;
  temperature: string;
  nextFollowUpAt: Date | null;
  sourceName: string;
  sourceColor: string;
  assignedToName: string | null;
  stageId: string;
};

export function PipelineBoard({ stages, leads }: { stages: Stage[]; leads: LeadCard[] }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  async function onDragEnd(event: DragEndEvent) {
    const leadId = String(event.active.id);
    const stageId = String(event.over?.id || "");
    if (!stageId) return;
    const stage = stages.find((item) => item.id === stageId);
    const lead = leads.find((item) => item.id === leadId);
    if (!stage || !lead || lead.stageId === stageId) return;
    const reason = stage.isLost ? window.prompt("Lost reason is required") || undefined : undefined;
    if (stage.isLost && !reason) return;
    const result = await changeLeadStage(leadId, stageId, reason);
    if (result.ok) toast.success(result.message);
    else toast.error(result.message);
    if (stage.key === "follow_up_required" && !lead.nextFollowUpAt) toast.warning("This lead has no next action.");
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => (
          <Column key={stage.id} stage={stage} leads={leads.filter((lead) => lead.stageId === stage.id)} />
        ))}
      </div>
    </DndContext>
  );
}

function Column({ stage, leads }: { stage: Stage; leads: LeadCard[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  return (
    <div ref={setNodeRef} className={`min-h-[620px] w-80 shrink-0 rounded-2xl border bg-slate-50 p-3 transition dark:bg-slate-900 ${isOver ? "border-indigo-400 ring-2 ring-indigo-100 dark:ring-indigo-950" : "border-slate-200 dark:border-slate-800"}`}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: stage.color }} />
          <h3 className="font-semibold">{stage.name}</h3>
        </div>
        <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-950">{leads.length}</span>
      </div>
      <div className="space-y-3">
        {leads.map((lead) => (
          <PipelineLeadCard key={lead.id} lead={lead} />
        ))}
      </div>
    </div>
  );
}

function PipelineLeadCard({ lead }: { lead: LeadCard }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: lead.id });
  const style = { transform: CSS.Translate.toString(transform) };
  return (
    <Card ref={setNodeRef} style={style} {...listeners} {...attributes} className={`cursor-grab p-4 transition hover:shadow-md ${isDragging ? "opacity-60 shadow-xl" : ""}`}>
      <Link href={`/app/leads/${lead.id}`} className="block">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">{lead.fullName}</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><Phone className="h-3 w-3" />{lead.phone}</p>
          </div>
          <TemperatureBadge temperature={lead.temperature} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <PriorityBadge priority={lead.priority} />
          <SourceBadge name={lead.sourceName} color={lead.sourceColor} />
        </div>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{lead.interestedCountry || "Country not set"} · {lead.assignedToName || "Unassigned"}</p>
        <p className={`mt-2 flex items-center gap-1 text-xs ${lead.nextFollowUpAt ? "text-slate-500" : "font-semibold text-amber-600"}`}>
          <Clock className="h-3 w-3" />
          {followUpLabel(lead.nextFollowUpAt)}
        </p>
      </Link>
    </Card>
  );
}
