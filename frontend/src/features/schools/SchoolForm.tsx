import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { SchoolOut } from "@/api/types";
import { applyServerErrors, errorMessage } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useCreateSchool, useUpdateSchool } from "./hooks";

// Mirrors SchoolCreate in backend/schemas.py
const schema = z.object({
  name: z.string().trim().min(2, "School name must be at least 2 characters").max(150, "School name must be 150 characters or fewer"),
  location: z.string().trim().max(150, "Location must be 150 characters or fewer"),
  description: z.string(),
  logo_url: z.string().trim().refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Enter a full link starting with http:// or https://"),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["name", "location", "description", "logo_url"] as const;

const nullable = (v: string) => (v.trim() === "" ? null : v.trim());

export function SchoolForm({ school, onDone, submitLabel }: { school?: SchoolOut; onDone: (s: SchoolOut) => void; submitLabel?: string }) {
  const create = useCreateSchool();
  const update = useUpdateSchool(school?.id ?? -1);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: school?.name ?? "",
      location: school?.location ?? "",
      description: school?.description ?? "",
      logo_url: school?.logo_url ?? "",
    },
  });
  const { register, handleSubmit, formState, setError } = form;
  const e = formState.errors;

  const onSubmit = handleSubmit(async (v) => {
    const body = { name: v.name.trim(), location: nullable(v.location), description: nullable(v.description), logo_url: nullable(v.logo_url) };
    try {
      let saved: SchoolOut;
      if (school) {
        const changed = Object.fromEntries(Object.entries(body).filter(([k, val]) => (school as unknown as Record<string, unknown>)[k] !== val));
        saved = Object.keys(changed).length ? await update.mutateAsync(changed) : school;
        toast.success("School updated.");
      } else {
        saved = await create.mutateAsync(body);
        toast.success(`${saved.name} is on Baller.`);
      }
      onDone(saved);
    } catch (err) {
      const applied = applyServerErrors(err, setError, FIELDS, (apiErr) =>
        apiErr.status === 409 && typeof apiErr.detail === "string" && /name/i.test(apiErr.detail)
          ? { field: "name", message: "A school with this name already exists." }
          : null,
      );
      if (!applied) toast.error(errorMessage(err));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field label="School name" error={e.name?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("name")} />}
      </Field>
      <Field label="Location" optional error={e.location?.message} hint="City, region or country">
        {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("location")} />}
      </Field>
      <Field label="About" optional error={e.description?.message}>
        {({ id, describedBy, invalid }) => <Textarea id={id} rows={3} aria-describedby={describedBy} aria-invalid={invalid} {...register("description")} />}
      </Field>
      <Field label="Logo link" optional error={e.logo_url?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} type="url" placeholder="https://" aria-describedby={describedBy} aria-invalid={invalid} {...register("logo_url")} />}
      </Field>
      <Button type="submit" className="w-full" loading={formState.isSubmitting}>
        {submitLabel ?? (school ? "Save changes" : "Create school")}
      </Button>
    </form>
  );
}
