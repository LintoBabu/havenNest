import { Link, useLocation, useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { accountConflictField, accountFields } from "../account-fields";
import { useSignUp } from "../auth.api";
import { AuthLayout } from "../components/AuthLayout";
import { GoogleButton } from "../components/GoogleButton";
import { PasswordStrength } from "../components/PasswordStrength";

const schema = z.object({
  ...accountFields,
  password: z.string().min(6, "At least 6 characters"),
});

export default function SignUpPage() {
  useDocumentTitle("Create an account");
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const signUp = useSignUp();
  const { register, handleSubmit, formState, control, setError } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { displayName: "", username: "", email: "", password: "" },
  });
  const password = useWatch({ control, name: "password" });

  const done = () => {
    toast.success("Welcome to HavenNest!");
    navigate(from, { replace: true });
  };

  return (
    <AuthLayout
      visual="signUp"
      title="Create your account"
      subtitle={
        <>
          Already have one?{" "}
          <Link to="/sign-in" state={location.state} className="font-medium text-brand-700 hover:underline dark:text-brand-400">
            Sign in
          </Link>
        </>
      }
    >
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(async (values) => {
          try {
            await signUp.mutateAsync(values);
            done();
          } catch (error) {
            const field = accountConflictField(error);
            const message = (error as Error).message;
            if (field) setError(field, { message }, { shouldFocus: true });
            else toast.error(message);
          }
        })}
      >
        <Field label="Display name (optional)" error={formState.errors.displayName?.message}>
          {(a) => <Input {...a} autoComplete="name" placeholder="Jane Doe" {...register("displayName")} />}
        </Field>
        <Field label="Username" hint="A unique handle for your profile" error={formState.errors.username?.message}>
          {(a) => <Input {...a} autoComplete="username" placeholder="jane.doe" {...register("username")} />}
        </Field>
        <Field label="Email" error={formState.errors.email?.message}>
          {(a) => <Input {...a} type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />}
        </Field>
        <Field label="Password" error={formState.errors.password?.message}>
          {(a) => (
            <div className="flex flex-col gap-2">
              <PasswordInput {...a} autoComplete="new-password" placeholder="At least 6 characters" {...register("password")} />
              <PasswordStrength password={password} />
            </div>
          )}
        </Field>
        <Button type="submit" size="lg" loading={signUp.isPending} className="mt-2">
          Create account
        </Button>
        <GoogleButton onSuccess={done} onError={toast.error} />
        <p className="text-center text-xs text-zinc-500">
          By creating an account you agree to use HavenNest respectfully. It&apos;s a portfolio project, so please
          don&apos;t share real personal details.
        </p>
      </form>
    </AuthLayout>
  );
}
