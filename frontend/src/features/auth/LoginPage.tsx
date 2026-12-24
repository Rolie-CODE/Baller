import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/auth/context";
import { safeNext } from "@/auth/guards";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { applyServerErrors, errorMessage, isStatus } from "@/api/errors";
import { useDocumentTitle } from "@/components/layout/Page";
import { AuthShell } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";
import { loginSchema, type LoginValues } from "./schemas";

export default function LoginPage() {
  useDocumentTitle("Log in");
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");

  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { username_or_email: "", password: "" } });
  const { register, handleSubmit, formState, setError } = form;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const user = await login(values.username_or_email, values.password);
      toast.success(`Welcome back, ${user.username}.`);
      navigate(safeNext(next), { replace: true });
    } catch (err) {
      if (isStatus(err, 401)) {
        setError("password", { message: "That username/email and password don't match. Try again." });
        return;
      }
      if (!applyServerErrors(err, setError, ["username_or_email", "password"])) toast.error(errorMessage(err));
    }
  });

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to update your profile and manage your teams."
      footer={
        <>
          New to Baller?{" "}
          <Link to={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className="font-semibold text-primary-ink hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label="Username or email" error={formState.errors.username_or_email?.message}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} autoComplete="username" autoFocus aria-describedby={describedBy} aria-invalid={invalid} {...register("username_or_email")} />
          )}
        </Field>
        <Field label="Password" error={formState.errors.password?.message}>
          {({ id, describedBy, invalid }) => (
            <PasswordInput id={id} autoComplete="current-password" aria-describedby={describedBy} aria-invalid={invalid} {...register("password")} />
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>
          Log in
        </Button>
      </form>
    </AuthShell>
  );
}
