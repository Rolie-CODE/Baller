import { Controller, type UseFormReturn } from "react-hook-form";
import { POSITIONS, POSITION_NAMES } from "@/api/types";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SchoolCombobox } from "@/components/domain/SchoolCombobox";
import { Avatar } from "@/components/ui/avatar";
import { cn, formatHeight } from "@/lib/utils";
import type { PlayerFormValues } from "./schema";

type Form = UseFormReturn<PlayerFormValues>;

export function NameAndPositionFields({ form }: { form: Form }) {
  const { register, formState, control } = form;
  const e = formState.errors;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" error={e.first_name?.message}>
          {({ id, describedBy, invalid }) => <Input id={id} autoComplete="given-name" aria-describedby={describedBy} aria-invalid={invalid} {...register("first_name")} />}
        </Field>
        <Field label="Last name" error={e.last_name?.message}>
          {({ id, describedBy, invalid }) => <Input id={id} autoComplete="family-name" aria-describedby={describedBy} aria-invalid={invalid} {...register("last_name")} />}
        </Field>
      </div>
      <Controller
        control={control}
        name="position"
        render={({ field, fieldState }) => (
          <fieldset aria-describedby={fieldState.error ? "position-error" : undefined}>
            <legend className="mb-2 text-sm font-semibold">Position</legend>
            <div role="radiogroup" className="grid grid-cols-5 gap-2">
              {POSITIONS.map((pos) => {
                const selected = field.value === pos;
                return (
                  <label
                    key={pos}
                    className={cn(
                      "flex cursor-pointer flex-col items-center rounded-xl border-2 px-1 py-3 text-center transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ring",
                      selected ? "border-primary bg-primary/10" : "border-border hover:border-muted",
                    )}
                  >
                    <input type="radio" className="sr-only" name="position" value={pos} checked={selected} onChange={() => field.onChange(pos)} onBlur={field.onBlur} />
                    <span className="font-display text-xl">{pos}</span>
                    <span className="mt-0.5 hidden text-[11px] leading-tight text-muted sm:block">{POSITION_NAMES[pos]}</span>
                    <span className="sr-only sm:hidden">{POSITION_NAMES[pos]}</span>
                  </label>
                );
              })}
            </div>
            {fieldState.error && (
              <p id="position-error" role="alert" className="mt-1.5 text-xs font-medium text-danger">
                {fieldState.error.message}
              </p>
            )}
          </fieldset>
        )}
      />
    </div>
  );
}

export function BodyAndJerseyFields({ form }: { form: Form }) {
  const { register, formState, watch } = form;
  const e = formState.errors;
  const heightPreview = formatHeight(Number(watch("height")) || null);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Height (inches)" optional error={e.height?.message} hint={heightPreview ? `That's ${heightPreview}` : "For example 75 for 6′3″"}>
        {({ id, describedBy, invalid }) => <Input id={id} type="number" inputMode="decimal" min={1} step="0.5" aria-describedby={describedBy} aria-invalid={invalid} {...register("height")} />}
      </Field>
      <Field label="Weight (pounds)" optional error={e.weight?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} type="number" inputMode="decimal" min={1} aria-describedby={describedBy} aria-invalid={invalid} {...register("weight")} />}
      </Field>
      <Field label="Jersey number" optional error={e.jersey_number?.message} hint="0 to 99">
        {({ id, describedBy, invalid }) => <Input id={id} type="number" inputMode="numeric" min={0} max={99} aria-describedby={describedBy} aria-invalid={invalid} {...register("jersey_number")} />}
      </Field>
      <Field label="Date of birth" optional error={e.date_of_birth?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} type="date" max={new Date().toISOString().slice(0, 10)} aria-describedby={describedBy} aria-invalid={invalid} {...register("date_of_birth")} />}
      </Field>
    </div>
  );
}

export function SchoolField({ form }: { form: Form }) {
  const { setValue, watch, formState } = form;
  return (
    <Field label="School" optional error={formState.errors.school_id?.message} hint="Linking your school puts you in school searches and on its page.">
      {({ id, describedBy, invalid }) => (
        <SchoolCombobox
          inputId={id}
          describedBy={describedBy}
          invalid={invalid}
          value={watch("school_text")}
          onTextChange={(t) => {
            setValue("school_text", t);
            if (!t) setValue("school_id", "", { shouldDirty: true });
          }}
          onSelect={(s) => {
            setValue("school_id", s ? String(s.id) : "", { shouldDirty: true, shouldValidate: true });
            setValue("school_text", s?.name ?? "");
          }}
        />
      )}
    </Field>
  );
}

export function BioAndPhotoFields({ form }: { form: Form }) {
  const { register, formState, watch } = form;
  const e = formState.errors;
  const url = watch("profile_image_url");
  const bio = watch("bio");
  return (
    <div className="space-y-5">
      <Field label="Bio" optional error={e.bio?.message} hint={`${bio.length} characters. Your game, your goals, your best moments.`}>
        {({ id, describedBy, invalid }) => <Textarea id={id} rows={5} aria-describedby={describedBy} aria-invalid={invalid} {...register("bio")} />}
      </Field>
      <div className="flex items-start gap-4">
        <Avatar
          key={url}
          src={/^https?:\/\//.test(url) ? url : null}
          alt="Photo preview"
          first={watch("first_name")}
          last={watch("last_name")}
          className="h-20 w-20 shrink-0 rounded-2xl"
        />
        <Field label="Photo link" optional className="flex-1" error={e.profile_image_url?.message} hint="Paste a link to a photo of you (https://…).">
          {({ id, describedBy, invalid }) => <Input id={id} type="url" inputMode="url" placeholder="https://" aria-describedby={describedBy} aria-invalid={invalid} {...register("profile_image_url")} />}
        </Field>
      </div>
    </div>
  );
}
