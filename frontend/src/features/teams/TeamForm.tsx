import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { SchoolOut, TeamOut } from "@/api/types";
import { applyServerErrors, errorMessage } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useCreateTeam, useUpdateTeam } from "./hooks";

// Mirrors TeamCreate / TeamUpdate in backend/schemas.py
const schema = z.object({
  name: z.string().trim().min(2, "Team name must be at least 2 characters").max(150, "Team name must be 150 characters or fewer"),
  description: z.string(),
  school_id: z.string().min(1, "Choose a school"),
});
type Values = z.infer<typeof schema>;

/**
 * Create a team (pass `schoolId`, or `schools` to choose from) or edit one (pass `team`).
 * The school can't be changed after creation: TeamUpdate has no school_id.
 */
export function TeamForm({ team, schoolId, schools, onDone, submitLabel }: {
  team?: TeamOut;
  schoolId?: number;
  schools?: SchoolOut[];
  onDone: (t: TeamOut) => void;
  submitLabel?: string;
}) {
  const create = useCreateTeam();
  const update = useUpdateTeam(team?.id ?? -1);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: team?.name ?? "",
      description: team?.description ?? "",
      school_id: String(team?.school_id ?? schoolId ?? ""),
    },
  });
  const { register, handleSubmit, formState, setError } = form;
  const e = formState.errors;

  const onSubmit = handleSubmit(async (v) => {
    const description = v.description.trim() === "" ? null : v.description.trim();
    try {
      let saved: TeamOut;
      if (team) {
        const body: { name?: string; description?: string | null } = {};
        if (v.name.trim() !== team.name) body.name = v.name.trim();
        if (description !== (team.description ?? null)) body.description = description;
        saved = Object.keys(body).length ? await update.mutateAsync(body) : team;
        toast.success("Team updated.");
      } else {
        saved = await create.mutateAsync({ name: v.name.trim(), description, school_id: Number(v.school_id) });
        toast.success(`${saved.name} is ready. Time to fill the roster.`);
      }
      onDone(saved);
    } catch (err) {
      if (!applyServerErrors(err, setError, ["name", "description", "school_id"])) toast.error(errorMessage(err));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field label="Team name" error={e.name?.message} hint={team ? undefined : "For example: Varsity Men, U18 Women"}>
        {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("name")} />}
      </Field>
      {!team && schools && (
        <Field label="School" error={e.school_id?.message}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("school_id")}>
              <option value="">Choose a school…</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
      <Field label="Description" optional error={e.description?.message}>
        {({ id, describedBy, invalid }) => <Textarea id={id} rows={3} aria-describedby={describedBy} aria-invalid={invalid} {...register("description")} />}
      </Field>
      <Button type="submit" className="w-full" loading={formState.isSubmitting}>
        {submitLabel ?? (team ? "Save changes" : "Create team")}
      </Button>
    </form>
  );
}
