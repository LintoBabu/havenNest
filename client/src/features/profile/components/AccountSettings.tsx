import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/Field";
import type { User } from "@/types/api";
import { useUpdateProfile } from "../profile.api";

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "At least 3 characters")
    .max(30, "At most 30 characters")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Letters, numbers, dots, dashes and underscores only"),
  email: z.email("Enter a valid email"),
});

export function AccountSettings({ user }: { user: User }) {
  const updateProfile = useUpdateProfile(user._id);
  const { register, handleSubmit, formState, reset } = useForm({
    resolver: zodResolver(schema),
    values: { username: user.username, email: user.email },
  });

  return (
    <Card className="p-6 md:p-8">
      <h2 className="text-lg font-semibold">Account details</h2>
      <p className="mt-1 text-sm text-zinc-500">Your username is shown to owners when you contact them.</p>
      <form
        noValidate
        className="mt-6 grid gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit(async (values) => {
          try {
            await updateProfile.mutateAsync(values);
            reset(values);
            toast.success("Account details saved");
          } catch (err) {
            toast.error((err as Error).message);
          }
        })}
      >
        <Field label="Username" error={formState.errors.username?.message}>
          {(a) => <Input {...a} autoComplete="username" {...register("username")} />}
        </Field>
        <Field label="Email" error={formState.errors.email?.message}>
          {(a) => <Input {...a} type="email" autoComplete="email" {...register("email")} />}
        </Field>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" loading={updateProfile.isPending} disabled={!formState.isDirty}>
            Save changes
          </Button>
          {formState.isDirty && (
            <Button variant="ghost" onClick={() => reset()}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
