import { Link, useLocation, useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSignUp } from "../auth.api";
import { AuthLayout } from "../components/AuthLayout";
import { GoogleButton } from "../components/GoogleButton";
import { PasswordStrength } from "../components/PasswordStrength";

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "At least 3 characters")
    .max(30, "At most 30 characters")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Letters, numbers, dots, dashes and underscores only"),
  email: z.email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});

export default function SignUpPage() {
  useDocumentTitle("Create an account");
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const signUp = useSignUp();
  const { register, handleSubmit, formState, control } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { username: "", email: "", password: "" },
  });
  const password = useWatch({ control, name: "password" });

  const done = () => {
    toast.success("Welcome to HavenNest!");
    navigate(from, { replace: true });
  };

  return (
    <AuthLayout
      slide={1}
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
        onSubmit={handleSubmit((values) => signUp.mutateAsync(values).then(done, (err: Error) => toast.error(err.message)))}
      >
        <Field label="Username" hint="This is how owners will see you" error={formState.errors.username?.message}>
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
