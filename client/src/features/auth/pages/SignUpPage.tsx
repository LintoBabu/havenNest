import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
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
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(schema) });

  const done = () => {
    toast.success("Welcome to HavenNest!");
    navigate(from, { replace: true });
  };

  return (
    <AuthLayout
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
        <Field label="Username" error={formState.errors.username?.message}>
          {(a) => <Input {...a} autoComplete="username" placeholder="jane.doe" {...register("username")} />}
        </Field>
        <Field label="Email" error={formState.errors.email?.message}>
          {(a) => <Input {...a} type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />}
        </Field>
        <Field label="Password" hint="At least 6 characters" error={formState.errors.password?.message}>
          {(a) => <PasswordInput {...a} autoComplete="new-password" {...register("password")} />}
        </Field>
        <Button type="submit" size="lg" loading={signUp.isPending} className="mt-2">
          Create account
        </Button>
        <GoogleButton onSuccess={done} onError={toast.error} />
      </form>
    </AuthLayout>
  );
}
