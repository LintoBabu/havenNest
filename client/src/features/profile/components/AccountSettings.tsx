import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Camera, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { accountConflictField, accountFields } from "@/features/auth/account-fields";
import { useImageUpload } from "@/hooks/useImageUpload";
import type { User } from "@/types/api";
import { useUpdateProfile } from "../profile.api";

const schema = z.object({ ...accountFields, currentPassword: z.string() });

export function AccountSettings({ user }: { user: User }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const upload = useImageUpload();
  const updateProfile = useUpdateProfile(user._id);
  const details = { displayName: user.displayName ?? "", username: user.username, email: user.email, currentPassword: "" };
  const { register, handleSubmit, formState, reset, setError, control } = useForm({
    resolver: zodResolver(schema),
    defaultValues: details,
  });
  const emailChanged = useWatch({ control, name: "email" }).trim().toLowerCase() !== user.email;

  const changeProfilePhoto = async (file: File) => {
    try {
      const avatar = await upload.mutateAsync(file);
      await updateProfile.mutateAsync({ avatar });
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-100 bg-brand-50 px-5 py-4 text-brand-950 dark:border-brand-900 dark:bg-brand-950/60 dark:text-brand-100">
        <h2 className="text-lg font-semibold">Account details</h2>
        {!editing && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => { reset(details); setEditing(true); }}
          >
            <Pencil className="size-4" aria-hidden /> Edit details
          </Button>
        )}
      </div>
      <div className="flex items-center gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
        <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="size-16 shrink-0 rounded-full bg-zinc-100 object-cover dark:bg-zinc-800" />
        <div className="flex flex-col items-start gap-2">
          <h3 className="text-sm font-semibold">Profile photo</h3>
          <Button
            variant="secondary"
            size="sm"
            loading={upload.isPending || (updateProfile.isPending && !!updateProfile.variables?.avatar)}
            disabled={updateProfile.isPending}
            onClick={() => fileRef.current?.click()}
          >
            <Camera className="size-4" aria-hidden /> Change profile photo
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            hidden
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void changeProfilePhoto(file);
            }}
          />
        </div>
      </div>
      {editing ? (
        <form
          noValidate
          className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3"
          onSubmit={handleSubmit(async (values) => {
            const changes = {
              displayName: values.displayName === details.displayName ? undefined : values.displayName,
              username: values.username === details.username ? undefined : values.username,
              email: values.email === details.email ? undefined : values.email,
            };
            if (changes.email !== undefined && !values.currentPassword) {
              setError("currentPassword", { message: "Enter your current password to change your email" }, { shouldFocus: true });
              return;
            }
            try {
              if (Object.values(changes).some((value) => value !== undefined)) {
                await updateProfile.mutateAsync({
                  ...changes,
                  currentPassword: changes.email === undefined ? undefined : values.currentPassword,
                });
                toast.success("Account details saved");
              }
              setEditing(false);
            } catch (error) {
              const field = accountConflictField(error);
              const message = (error as Error).message;
              if (field) setError(field, { message }, { shouldFocus: true });
              else if (message === "Your current password is incorrect") setError("currentPassword", { message }, { shouldFocus: true });
              else toast.error(message);
            }
          })}
        >
          <Field label="Display name (optional)" error={formState.errors.displayName?.message}>
            {(a) => <Input {...a} autoComplete="name" {...register("displayName")} />}
          </Field>
          <Field label="Username" error={formState.errors.username?.message}>
            {(a) => <Input {...a} autoComplete="username" {...register("username")} />}
          </Field>
          <Field label="Email" error={formState.errors.email?.message}>
            {(a) => <Input {...a} type="email" autoComplete="email" {...register("email")} />}
          </Field>
          {emailChanged && (
            <Field label="Current password" error={formState.errors.currentPassword?.message}>
              {(a) => <PasswordInput {...a} autoComplete="current-password" {...register("currentPassword")} />}
            </Field>
          )}
          <div className="col-span-full flex gap-2">
            <Button type="submit" loading={formState.isSubmitting} disabled={!formState.isDirty || upload.isPending || updateProfile.isPending}>
              Save changes
            </Button>
            <Button variant="ghost" disabled={formState.isSubmitting} onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <dl className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Display name</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{user.displayName || "Not set"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Username</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">@{user.username}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Email</dt>
            <dd className="mt-1 text-sm font-medium wrap-break-word">{user.email}</dd>
          </div>
        </dl>
      )}
    </Card>
  );
}
