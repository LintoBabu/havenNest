import { Link, useLocation, useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { authApi } from "../auth.api";
import { useAuthStore } from "../auth.store";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordStrength } from "../components/PasswordStrength";

const schema = z.object({
  password: z.string().min(6, "At least 6 characters").max(128, "At most 128 characters"),
  confirm: z.string(),
}).refine(({ password, confirm }) => password === confirm, { message: "Passwords don't match", path: ["confirm"] });

export default function ResetPasswordPage() {
  useDocumentTitle("Choose a new password");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearUser = useAuthStore((state) => state.clearUser);
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get("token") ?? "";
  const validLink = /^[a-f0-9]{64}$/.test(token);
  const { register, handleSubmit, formState, control, setError } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });
  const password = useWatch({ control, name: "password" });

  return (
    <AuthLayout allowSignedIn title="Choose a new password" subtitle="After resetting your password, sign in again with the new one.">
      <div className="flex flex-col gap-4">
        {validLink ? (
          <form noValidate className="flex flex-col gap-4" onSubmit={handleSubmit(async (values) => {
            try {
              await authApi.resetPassword(token, values.password);
              clearUser();
              queryClient.clear();
              toast.success("Password reset. You can now sign in.");
              navigate("/sign-in", { replace: true });
            } catch (error) {
              setError("root", { message: (error as Error).message });
            }
          })}>
            <Field label="New password" error={formState.errors.password?.message}>
              {(a) => <PasswordInput {...a} autoComplete="new-password" {...register("password")} />}
            </Field>
            <PasswordStrength password={password} />
            <Field label="Confirm new password" error={formState.errors.confirm?.message}>
              {(a) => <PasswordInput {...a} autoComplete="new-password" {...register("confirm")} />}
            </Field>
            {formState.errors.root?.message && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{formState.errors.root.message}</p>}
            <Button type="submit" size="lg" loading={formState.isSubmitting}>Reset password</Button>
          </form>
        ) : <p role="alert" className="text-sm text-red-700 dark:text-red-400">This password reset link is invalid.</p>}
        <Link to="/forgot-password" className="font-medium text-brand-700 hover:underline dark:text-brand-400">Request a new reset link</Link>
      </div>
    </AuthLayout>
  );
}
