import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { signInIdentifier } from "../account-fields";
import { authApi } from "../auth.api";
import { AuthLayout } from "../components/AuthLayout";

const schema = z.object({ identifier: signInIdentifier });

export default function ForgotPasswordPage() {
  const location = useLocation();
  const forgotEmail = new URLSearchParams(location.search).get("help") === "email";
  const title = forgotEmail ? "Forgot your email?" : "Reset your password";
  useDocumentTitle(title);
  const [message, setMessage] = useState("");
  const { register, handleSubmit, formState, setError } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "" },
  });
  const signIn = (
    <Link to="/sign-in" state={location.state} className="font-medium text-brand-700 hover:underline dark:text-brand-400">
      Back to sign in
    </Link>
  );

  return (
    <AuthLayout title={title} subtitle={forgotEmail
      ? "You can sign in with your username. If you also forgot your password, request a reset link below."
      : "Enter your email or username to request a password reset link."}>
      <div className="flex flex-col gap-4">
        {message ? (
          <p role="status" className="rounded-xl bg-brand-50 p-4 text-sm text-brand-900 dark:bg-brand-950 dark:text-brand-200">{message}</p>
        ) : (
          <form noValidate className="flex flex-col gap-4" onSubmit={handleSubmit(async ({ identifier }) => {
            try {
              const result = await authApi.forgotPassword(identifier);
              setMessage(result.message);
            } catch (error) {
              setError("root", { message: (error as Error).message });
            }
          })}>
            <Field label="Email or username" error={formState.errors.identifier?.message}>
              {(a) => <Input {...a} autoComplete="username" autoCapitalize="none" spellCheck={false} {...register("identifier")} />}
            </Field>
            {formState.errors.root?.message && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{formState.errors.root.message}</p>}
            <Button type="submit" size="lg" loading={formState.isSubmitting}>Send reset link</Button>
          </form>
        )}
        {signIn}
      </div>
    </AuthLayout>
  );
}
