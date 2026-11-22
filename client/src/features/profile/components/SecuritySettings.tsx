import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ChevronDown, LockKeyhole, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Card } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PasswordStrength } from "@/features/auth/components/PasswordStrength";
import type { User } from "@/types/api";
import { useDeleteAccount, useUpdateProfile } from "../profile.api";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    password: z.string().min(6, "At least 6 characters"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ["confirm"] })
  .refine((v) => v.password !== v.currentPassword, {
    message: "Choose a different password from your current one",
    path: ["password"],
  });

function ChangePassword({ user, expanded }: { user: User; expanded: boolean }) {
  const updateProfile = useUpdateProfile(user._id);
  const { register, handleSubmit, formState, reset, control } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", password: "", confirm: "" },
  });
  const password = useWatch({ control, name: "password" });

  return (
    <Card>
      <details className="group" open={expanded || undefined}>
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-[var(--radius-card)] px-5 py-4 text-sm [&::-webkit-details-marker]:hidden">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
            <LockKeyhole className="size-5" aria-hidden />
          </span>
          <span className="font-semibold">Change password</span>
          <ChevronDown className="ml-auto size-5 shrink-0 text-zinc-500 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <form
          noValidate
          className="grid items-start gap-4 border-t border-zinc-200 px-5 py-4 lg:grid-cols-3 dark:border-zinc-800"
          onSubmit={handleSubmit(async ({ currentPassword, password: newPassword }) => {
            try {
              await updateProfile.mutateAsync({ currentPassword, password: newPassword });
              reset();
              toast.success("Password changed");
            } catch (err) {
              toast.error((err as Error).message);
            }
          })}
        >
          <Field label="Current password" error={formState.errors.currentPassword?.message}>
            {(a) => <PasswordInput {...a} autoComplete="current-password" {...register("currentPassword")} />}
          </Field>
          <Field label="New password" error={formState.errors.password?.message}>
            {(a) => (
              <div className="flex flex-col gap-2">
                <PasswordInput {...a} autoComplete="new-password" {...register("password")} />
                <PasswordStrength password={password} />
              </div>
            )}
          </Field>
          <Field label="Confirm new password" error={formState.errors.confirm?.message}>
            {(a) => <PasswordInput {...a} autoComplete="new-password" {...register("confirm")} />}
          </Field>
          <div className="lg:col-span-3 lg:justify-self-end">
            <Button type="submit" loading={updateProfile.isPending}>
              Update password
            </Button>
          </div>
        </form>
      </details>
    </Card>
  );
}

function DangerZone({ user }: { user: User }) {
  const navigate = useNavigate();
  const deleteAccount = useDeleteAccount(user._id);
  const [confirming, setConfirming] = useState(false);

  return (
    <Card className="flex flex-col gap-3 px-5 py-4 ring-red-200 sm:flex-row sm:items-center sm:justify-between dark:ring-red-900/60">
      <div className="flex gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
          <ShieldAlert className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold text-red-700 dark:text-red-400">Delete account</h2>
          <p className="text-sm text-zinc-500">Permanently removes your account and all of your listings.</p>
        </div>
      </div>
      <Button variant="danger" onClick={() => setConfirming(true)}>
        Delete account
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Delete your account?"
        description="Your account and all of your listings will be permanently deleted. This can't be undone."
        confirmLabel="Delete my account"
        loading={deleteAccount.isPending}
        onClose={() => setConfirming(false)}
        onConfirm={() =>
          deleteAccount.mutate(undefined, {
            onSuccess: () => {
              toast.success("Your account was deleted");
              navigate("/");
            },
            onError: (err) => toast.error(err.message),
          })
        }
      />
    </Card>
  );
}

export function SecuritySettings({ user, expandPassword }: { user: User; expandPassword: boolean }) {
  return (
    <div id="security" className="flex scroll-mt-20 flex-col gap-4">
      <ChangePassword user={user} expanded={expandPassword} />
      <DangerZone user={user} />
    </div>
  );
}
