import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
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

/** Created by `pnpm seed`, so visitors (and recruiters) can look around in one click. */
const DEMO_ACCOUNT = { email: "demo@havennest.dev", password: "demo1234" };

export default function SignInPage() {
  useDocumentTitle("Sign in");
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const signIn = useSignIn();
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(schema) });

  const done = (message?: string) => {
    if (message) toast.success(message);
    navigate(from, { replace: true });
  };
  const submit = (values: z.infer<typeof schema>, message?: string) =>
    signIn.mutateAsync(values).then(
      (user) => done(message ?? `Welcome back, ${user.username}!`),
      (err: Error) => toast.error(err.message),
    );

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={
        <>
          New to HavenNest?{" "}
          <Link to="/sign-up" state={location.state} className="font-medium text-brand-700 hover:underline dark:text-brand-400">
            Create an account
          </Link>
        </>
      }
    >
      <Button
        variant="secondary"
        size="lg"
        className="w-full border border-dashed border-brand-400 bg-brand-50/60 text-brand-800 ring-0 hover:bg-brand-50 dark:border-brand-700 dark:bg-brand-950/40 dark:text-brand-200 dark:hover:bg-brand-950/70"
        loading={signIn.isPending && signIn.variables?.email === DEMO_ACCOUNT.email}
        onClick={() => submit(DEMO_ACCOUNT, "Signed in to the demo account")}
      >
        <Sparkles className="size-4" /> Try the demo account
      </Button>

      <div className="my-6 flex items-center gap-3 text-xs text-zinc-400 select-none">
        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" /> or sign in with email
        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <form noValidate className="flex flex-col gap-4" onSubmit={handleSubmit((values) => submit(values))}>
        <Field label="Email" error={formState.errors.email?.message}>
          {(a) => <Input {...a} type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />}
        </Field>
        <Field label="Password" error={formState.errors.password?.message}>
          {(a) => <PasswordInput {...a} autoComplete="current-password" placeholder="••••••••" {...register("password")} />}
        </Field>
        <Button
          type="submit"
          size="lg"
          className="mt-2"
          loading={signIn.isPending && signIn.variables?.email !== DEMO_ACCOUNT.email}
        >
          Sign in
        </Button>
        <GoogleButton onSuccess={() => done("Signed in with Google")} onError={toast.error} />
      </form>
    </AuthLayout>
  );
}
