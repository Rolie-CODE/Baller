import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ClipboardList, Basketball } from "lucide-react";
import { useAuth } from "@/auth/context";
import { safeNext } from "@/auth/guards";
import { ApiError } from "@/api/client";
import { applyServerErrors, errorMessage } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { useDocumentTitle } from "@/components/layout/Page";
import { cn } from "@/lib/utils";
import { AuthShell } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";
import { passwordStrength, signupSchema, type SignupValues } from "./schemas";

const roles = [
  { value: "PLAYER", title: "I'm a player", text: "Build a profile and get discovered.", icon: Basketball },
  { value: "COACH", title: "I'm a coach", text: "Run your school, teams and rosters.", icon: ClipboardList },
] as const;

const strengthColors = ["bg-danger", "bg-danger", "bg-[#ffc21a]", "bg-success", "bg-success"];

export default function SignupPage() {
  useDocumentTitle("Sign up");
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");

  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    defaultValues: { role: params.get("role") === "COACH" ? "COACH" : "PLAYER", username: "", email: "", password: "" },
  });
  const { register, handleSubmit, formState, setError, control } = form;
  const strength = passwordStrength(useWatch({ control, name: "password" }));

  const onSubmit = handleSubmit(async (values) => {
    try {
      const user = await registerUser(values);
      toast.success(`You're in, ${user.username}. Let's set you up.`);
      const onboarding = user.role === "COACH" ? "/onboarding/coach" : "/onboarding/player";
      navigate(next ? safeNext(next) : onboarding, { replace: true });
    } catch (err) {
      const applied = applyServerErrors(err, setError, ["username", "email", "password", "role"], (e: ApiError) => {
        if (e.status !== 409 || typeof e.detail !== "string") return null;
        if (/email/i.test(e.detail)) return { field: "email", message: "That email already has an account. Try logging in." };
        if (/username/i.test(e.detail)) return { field: "username", message: "That username is taken. Try another." };
        return null;
      });
      if (!applied) toast.error(errorMessage(err));
    }
  });

  return (
    <AuthShell
      title="Join Baller"
      subtitle="Free, quick, and built for the court."
      footer={
        <>
          Already have an account?{" "}
          <Link to={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-primary-ink hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Who are you?</legend>
              <div role="radiogroup" className="grid grid-cols-2 gap-3">
                {roles.map(({ value, title, text, icon: Icon }) => {
                  const selected = field.value === value;
                  return (
                    <label
                      key={value}
                      className={cn(
                        "relative flex cursor-pointer flex-col rounded-2xl border-2 p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ring",
                        selected ? "border-primary bg-primary/10" : "border-border hover:border-muted",
                      )}
                    >
                      <input type="radio" name={field.name} value={value} checked={selected} onChange={() => field.onChange(value)} className="sr-only" />
                      <Icon className={cn("mb-3 h-6 w-6", selected ? "text-primary-ink" : "text-muted")} aria-hidden />
                      <span className="font-bold">{title}</span>
                      <span className="mt-0.5 text-xs text-muted">{text}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
        />
        <Field label="Username" error={formState.errors.username?.message} hint="3–50 characters. This is how people will find you.">
          {({ id, describedBy, invalid }) => (
            <Input id={id} autoComplete="username" aria-describedby={describedBy} aria-invalid={invalid} {...register("username")} />
          )}
        </Field>
        <Field label="Email" error={formState.errors.email?.message}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="email" autoComplete="email" aria-describedby={describedBy} aria-invalid={invalid} {...register("email")} />
          )}
        </Field>
        <Field
          label="Password"
          error={formState.errors.password?.message}
          hint={
            strength.label ? (
              <span className="flex items-center gap-2" aria-live="polite">
                <span className="flex flex-1 gap-1" aria-hidden>
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i} className={cn("h-1.5 flex-1 rounded-full", i <= strength.score ? strengthColors[strength.score] : "bg-surface-2")} />
                  ))}
                </span>
                <span>Strength: {strength.label}</span>
              </span>
            ) : (
              "At least 6 characters."
            )
          }
        >
          {({ id, describedBy, invalid }) => (
            <PasswordInput id={id} autoComplete="new-password" aria-describedby={describedBy} aria-invalid={invalid} {...register("password")} />
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
