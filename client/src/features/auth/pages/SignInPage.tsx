import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSignIn } from "../auth.api";
import { AuthLayout } from "../components/AuthLayout";
import { GoogleButton } from "../components/GoogleButton";

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export default function SignInPage() {
  useDocumentTitle("Sign in");
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const signIn = useSignIn();
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(schema) });

  const done = () => navigate(from, { replace: true });

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={
        <>
          New here?{" "}
          <Link to="/sign-up" state={location.state} className="font-medium text-brand-700 hover:underline dark:text-brand-400">
            Create an account
          </Link>
        </>
      }
    >
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) =>
          signIn.mutateAsync(values).then(done, (err: Error) => toast.error(err.message)),
        )}
      >
        <Field label="Email" error={formState.errors.email?.message}>
          {(a) => <Input {...a} type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />}
        </Field>
        <Field label="Password" error={formState.errors.password?.message}>
          {(a) => <PasswordInput {...a} autoComplete="current-password" {...register("password")} />}
        </Field>
        <Button type="submit" size="lg" loading={signIn.isPending} className="mt-2">
          Sign in
        </Button>
        <GoogleButton onSuccess={done} onError={toast.error} />
      </form>
      <p className="mt-6 rounded-xl bg-zinc-100 p-3 text-xs text-zinc-500 dark:bg-zinc-900">
        Trying it out? After <code>npm run seed</code>, sign in as <b>demo@havennest.dev</b> / <b>demo1234</b>.
      </p>
    </AuthLayout>
  );
}
