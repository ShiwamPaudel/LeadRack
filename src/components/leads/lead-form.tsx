"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { CalendarPlus, Save } from "lucide-react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { COUNTRIES, FOLLOW_UP_TYPES, INTAKES } from "@/lib/constants/defaults";
import { leadSchema } from "@/lib/validations/lead";
import { createLead, updateLead } from "@/server/actions/leads";
import type { z } from "zod";

type LeadFormValues = z.infer<typeof leadSchema>;
type Option = { id: string; name: string; role?: string };

export function LeadForm({
  sources,
  stages,
  members,
  lead,
}: {
  sources: Option[];
  stages: Option[];
  members: Option[];
  lead?: Partial<LeadFormValues> & { id: string };
}) {
  const [pending, startTransition] = useTransition();
  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema) as never,
    defaultValues: {
      fullName: lead?.fullName || "",
      phone: lead?.phone || "",
      email: lead?.email || "",
      alternatePhone: lead?.alternatePhone || "",
      sourceId: lead?.sourceId || sources[0]?.id || "",
      stageId: lead?.stageId || stages[0]?.id || "",
      assignedToId: lead?.assignedToId || "",
      priority: lead?.priority || "medium",
      temperature: lead?.temperature || "warm",
      interestedCountry: lead?.interestedCountry || "",
      interestedCourse: lead?.interestedCourse || "",
      interestedIntake: lead?.interestedIntake || "",
      currentEducation: lead?.currentEducation || "",
      academicScore: lead?.academicScore || "",
      englishTestStatus: lead?.englishTestStatus || "",
      budgetRange: lead?.budgetRange || "",
      city: lead?.city || "",
      address: lead?.address || "",
      parentName: lead?.parentName || "",
      parentPhone: lead?.parentPhone || "",
      message: lead?.message || "",
      status: lead?.status || "active",
      lostReason: lead?.lostReason || "",
      nextFollowUpAt: lead?.nextFollowUpAt || "",
      followUpType: undefined,
      followUpTitle: "",
    },
  });

  function onSubmit(values: LeadFormValues) {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null) formData.set(key, String(value));
    });
    startTransition(async () => {
      const result = lead?.id ? await updateLead(lead.id, formData) : await createLead(formData);
      if (result && !result.ok) toast.error(result.message);
      if (result?.ok) toast.success(result.message);
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Basic information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" error={form.formState.errors.fullName?.message}>
              <Input {...form.register("fullName")} placeholder="Aarav Sharma" />
            </Field>
            <Field label="Phone" error={form.formState.errors.phone?.message}>
              <Input {...form.register("phone")} placeholder="+977 98..." />
            </Field>
            <Field label="Email" error={form.formState.errors.email?.message}>
              <Input {...form.register("email")} type="email" />
            </Field>
            <Field label="Alternate phone">
              <Input {...form.register("alternatePhone")} />
            </Field>
            <Field label="City">
              <Input {...form.register("city")} placeholder="Kathmandu" />
            </Field>
            <Field label="Address">
              <Input {...form.register("address")} />
            </Field>
            <Field label="Parent name">
              <Input {...form.register("parentName")} />
            </Field>
            <Field label="Parent phone">
              <Input {...form.register("parentPhone")} />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Interest details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Interested country">
              <Select {...form.register("interestedCountry")}>
                <option value="">Select country</option>
                {COUNTRIES.map((country) => (
                  <option key={country}>{country}</option>
                ))}
              </Select>
            </Field>
            <Field label="Interested course">
              <Input {...form.register("interestedCourse")} placeholder="Bachelor of IT" />
            </Field>
            <Field label="Interested intake">
              <Select {...form.register("interestedIntake")}>
                <option value="">Select intake</option>
                {INTAKES.map((intake) => (
                  <option key={intake}>{intake}</option>
                ))}
              </Select>
            </Field>
            <Field label="Current education">
              <Input {...form.register("currentEducation")} placeholder="+2 Science" />
            </Field>
            <Field label="Academic score">
              <Input {...form.register("academicScore")} placeholder="3.4 GPA" />
            </Field>
            <Field label="English test status">
              <Input {...form.register("englishTestStatus")} placeholder="IELTS planned" />
            </Field>
            <Field label="Budget range">
              <Input {...form.register("budgetRange")} placeholder="NPR 20-30L" />
            </Field>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Pipeline and ownership</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Source" error={form.formState.errors.sourceId?.message}>
              <Select {...form.register("sourceId")}>
                {sources.map((source) => (
                  <option key={source.id} value={source.id}>{source.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Stage" error={form.formState.errors.stageId?.message}>
              <Select {...form.register("stageId")}>
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>{stage.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Assigned counselor">
              <Select {...form.register("assignedToId")}>
                <option value="">Unassigned</option>
                {members.filter((member) => member.role !== "viewer").map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Priority">
                <Select {...form.register("priority")}>
                  {["low", "medium", "high", "urgent"].map((item) => <option key={item} value={item}>{item}</option>)}
                </Select>
              </Field>
              <Field label="Temperature">
                <Select {...form.register("temperature")}>
                  {["cold", "warm", "hot"].map((item) => <option key={item} value={item}>{item}</option>)}
                </Select>
              </Field>
            </div>
            <Field label="Status">
              <Select {...form.register("status")}>
                {["active", "converted", "lost", "dormant"].map((item) => <option key={item} value={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Lost reason" error={form.formState.errors.lostReason?.message}>
              <Input {...form.register("lostReason")} placeholder="Required when status is lost" />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Follow-up</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Next follow-up">
              <Input {...form.register("nextFollowUpAt")} type="datetime-local" />
            </Field>
            <Field label="Follow-up type">
              <Select {...form.register("followUpType")}>
                <option value="">No task</option>
                {FOLLOW_UP_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
            </Field>
            <Field label="Follow-up title">
              <Input {...form.register("followUpTitle")} placeholder="Call about documents" />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea {...form.register("message")} placeholder="Student goals, questions, objections, scholarship interest..." />
            <Button className="w-full" disabled={pending}>
              {lead ? <Save className="h-4 w-4" /> : <CalendarPlus className="h-4 w-4" />}
              {pending ? "Saving..." : lead ? "Save lead" : "Create lead"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
