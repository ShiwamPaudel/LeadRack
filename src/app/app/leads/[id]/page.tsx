import { notFound } from "next/navigation";
import { CalendarPlus, Clock, MapPin, MessageSquare, Phone, UserRound } from "lucide-react";
import { LeadForm } from "@/components/leads/lead-form";
import { LeadQuickActions } from "@/components/leads/lead-actions";
import { PageHeader } from "@/components/shared/page-header";
import { PriorityBadge, SourceBadge, StageBadge, LeadStatusBadge } from "@/components/shared/badges";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { formatDateTime, followUpLabel } from "@/lib/utils";
import { requireUser } from "@/lib/auth/session";
import { getLeadById } from "@/server/queries/leads";
import { getLeadOptions } from "@/server/queries/options";
import { addLeadNote, createFollowUp, markLeadLost } from "@/server/actions/leads";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [data, options] = await Promise.all([getLeadById(user, id), getLeadOptions(user.organizationId)]);
  if (!data) notFound();
  const { lead } = data;

  const formLead = {
    ...lead,
    email: lead.email || "",
    alternatePhone: lead.alternatePhone || "",
    assignedToId: lead.assignedToId || "",
    interestedCountry: lead.interestedCountry || "",
    interestedCourse: lead.interestedCourse || "",
    interestedIntake: lead.interestedIntake || "",
    currentEducation: lead.currentEducation || "",
    academicScore: lead.academicScore || "",
    englishTestStatus: lead.englishTestStatus || "",
    budgetRange: lead.budgetRange || "",
    city: lead.city || "",
    address: lead.address || "",
    parentName: lead.parentName || "",
    parentPhone: lead.parentPhone || "",
    message: lead.message || "",
    lostReason: lead.lostReason || "",
    nextFollowUpAt: lead.nextFollowUpAt ? toLocalInput(lead.nextFollowUpAt) : "",
  };

  return (
    <div>
      <PageHeader title={lead.fullName} description="Lead profile, timeline, notes, follow-ups, and conversion actions." action={<LeadQuickActions leadId={lead.id} phone={lead.phone} email={lead.email} />} />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card>
            <CardContent className="p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <PriorityBadge priority={lead.priority} />
                    <LeadStatusBadge status={lead.status} />
                    <StageBadge name={data.stageName} color={data.stageColor} />
                  </div>
                  <div className="mt-4 grid gap-3 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                    <Info icon={<Phone className="h-4 w-4" />} label={lead.phone} />
                    <Info icon={<MapPin className="h-4 w-4" />} label={lead.city || "City not set"} />
                    <Info icon={<UserRound className="h-4 w-4" />} label={data.assignedToName || "Unassigned"} />
                    <Info icon={<Clock className="h-4 w-4" />} label={followUpLabel(lead.nextFollowUpAt)} />
                  </div>
                </div>
                <div className="rounded-2xl bg-indigo-50 p-5 text-center dark:bg-indigo-950">
                  <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">Lead score</p>
                  <p className="text-4xl font-bold text-indigo-700 dark:text-indigo-200">{lead.leadScore}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs
            tabs={[
              { value: "overview", label: "Overview", content: <Overview lead={lead} sourceName={data.sourceName} sourceColor={data.sourceColor} /> },
              { value: "timeline", label: "Timeline", content: <Timeline rows={data.activities} /> },
              { value: "notes", label: "Notes", content: <Notes leadId={lead.id} rows={data.notes} /> },
              { value: "followups", label: "Follow-ups", content: <FollowUps leadId={lead.id} rows={data.followUps} /> },
              {
                value: "details",
                label: "Edit details",
                content: <LeadForm sources={options.sources} stages={options.stages} members={options.members} countries={options.countries} intakes={options.intakes} lead={formLead} />,
              },
            ]}
          />
        </div>
        <aside className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Next follow-up</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={lead.nextFollowUpAt ? "font-semibold" : "font-semibold text-amber-600"}>{followUpLabel(lead.nextFollowUpAt)}</p>
              <p className="mt-2 text-sm text-slate-500">Every active lead should have a next action.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Source</CardTitle>
            </CardHeader>
            <CardContent>
              <SourceBadge name={data.sourceName} color={data.sourceColor} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Important info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row label="Country" value={lead.interestedCountry} />
              <Row label="Course" value={lead.interestedCourse} />
              <Row label="Intake" value={lead.interestedIntake} />
              <Row label="Education" value={lead.currentEducation} />
              <Row label="Budget" value={lead.budgetRange} />
              {lead.lostReason ? <Row label="Lost reason" value={lead.lostReason} /> : null}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Mark lost</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                action={async (formData) => {
                  "use server";
                  await markLeadLost(formData);
                }}
                className="space-y-3"
              >
                <input type="hidden" name="leadId" value={lead.id} />
                <Input name="reason" placeholder="Reason is required" />
                <Button variant="destructive" className="w-full" type="submit">Mark as lost</Button>
              </form>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Overview({ lead, sourceName, sourceColor }: { lead: { [key: string]: unknown }; sourceName: string; sourceColor: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card><CardHeader><CardTitle>Contact details</CardTitle></CardHeader><CardContent className="space-y-2 text-sm"><Row label="Phone" value={String(lead.phone || "")} /><Row label="Email" value={String(lead.email || "")} /><Row label="Parent" value={String(lead.parentName || "")} /><Row label="Parent phone" value={String(lead.parentPhone || "")} /></CardContent></Card>
      <Card><CardHeader><CardTitle>Interest</CardTitle></CardHeader><CardContent className="space-y-2 text-sm"><Row label="Country" value={String(lead.interestedCountry || "")} /><Row label="Course" value={String(lead.interestedCourse || "")} /><Row label="Intake" value={String(lead.interestedIntake || "")} /><div className="pt-2"><SourceBadge name={sourceName} color={sourceColor} /></div></CardContent></Card>
      <Card className="md:col-span-2"><CardHeader><CardTitle>Student message</CardTitle></CardHeader><CardContent><p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{String(lead.message || "No message recorded.")}</p></CardContent></Card>
    </div>
  );
}

function Timeline({ rows }: { rows: { activity: { id: string; title: string; description: string | null; createdAt: Date }; actorName: string | null }[] }) {
  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        {rows.map((row) => (
          <div key={row.activity.id} className="flex gap-3">
            <div className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-600" />
            <div>
              <p className="font-semibold">{row.activity.title}</p>
              <p className="text-sm text-slate-500">{row.actorName || "System"} · {formatDateTime(row.activity.createdAt)}</p>
              {row.activity.description ? <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{row.activity.description}</p> : null}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function Notes({ leadId, rows }: { leadId: string; rows: { note: { id: string; body: string; isPinned: boolean; createdAt: Date }; userName: string; userAvatar: string | null }[] }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Add note</CardTitle></CardHeader>
        <CardContent>
          <form
            action={async (formData) => {
              "use server";
              await addLeadNote(formData);
            }}
            className="space-y-3"
          >
            <input type="hidden" name="leadId" value={leadId} />
            <Textarea name="body" placeholder="Record what happened in the conversation..." />
            <Label className="flex items-center gap-2"><input type="checkbox" name="isPinned" /> Pin this note</Label>
            <Button type="submit"><MessageSquare className="h-4 w-4" />Add note</Button>
          </form>
        </CardContent>
      </Card>
      {rows.map((row) => (
        <Card key={row.note.id}>
          <CardContent className="flex gap-3 p-4">
            <UserAvatar name={row.userName} url={row.userAvatar} size="sm" />
            <div>
              <p className="text-sm leading-6">{row.note.body}</p>
              <p className="mt-2 text-xs text-slate-500">{row.userName} · {formatDateTime(row.note.createdAt)} {row.note.isPinned ? "· Pinned" : ""}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function FollowUps({ leadId, rows }: { leadId: string; rows: { followUp: { id: string; title: string; type: string; status: string; dueAt: Date; notes: string | null }; assignedToName: string | null }[] }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Schedule follow-up</CardTitle></CardHeader>
        <CardContent>
          <form
            action={async (formData) => {
              "use server";
              await createFollowUp(formData);
            }}
            className="grid gap-3 sm:grid-cols-2"
          >
            <input type="hidden" name="leadId" value={leadId} />
            <Input name="title" placeholder="Call about SOP documents" required />
            <Select name="type" defaultValue="call"><option value="call">Call</option><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="meeting">Meeting</option><option value="office_visit">Office visit</option><option value="other">Other</option></Select>
            <Input name="dueAt" type="datetime-local" required />
            <Input name="notes" placeholder="Notes" />
            <Button className="sm:col-span-2" type="submit"><CalendarPlus className="h-4 w-4" />Schedule next follow-up</Button>
          </form>
        </CardContent>
      </Card>
      {rows.map((row) => (
        <Card key={row.followUp.id}>
          <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{row.followUp.title}</p>
              <p className="text-sm text-slate-500">{row.followUp.type} · {row.assignedToName || "Unassigned"} · {formatDateTime(row.followUp.dueAt)}</p>
              {row.followUp.notes ? <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{row.followUp.notes}</p> : null}
            </div>
            <LeadStatusBadge status={row.followUp.status} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function Info({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <div className="flex items-center gap-2">{icon}<span>{label}</span></div>;
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return <div className="flex justify-between gap-3"><span className="text-slate-500">{label}</span><span className="text-right font-semibold">{value || "Not set"}</span></div>;
}

function toLocalInput(date: Date) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}
