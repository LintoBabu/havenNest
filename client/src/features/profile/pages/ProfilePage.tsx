import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Camera, House, LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/button-styles";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Card, EmptyState } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useSignOut } from "@/features/auth/auth.api";
import { useCurrentUser } from "@/features/auth/auth.store";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/features/listings/components/ListingCard";
import { useDeleteListing, useOwnerListings } from "@/features/listings/listings.api";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useImageUpload } from "@/hooks/useImageUpload";
import type { Listing, User } from "@/types/api";
import { useDeleteAccount, useUpdateProfile, type ProfileUpdate } from "../profile.api";

const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "At least 3 characters")
    .max(30, "At most 30 characters")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Letters, numbers, dots, dashes and underscores only"),
  email: z.email("Enter a valid email"),
  password: z.union([z.literal(""), z.string().min(6, "At least 6 characters")]),
});

function ProfileForm({ user }: { user: User }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const updateProfile = useUpdateProfile(user._id);
  const upload = useImageUpload();
  const { register, handleSubmit, formState, reset } = useForm({
    resolver: zodResolver(profileSchema),
    values: { username: user.username, email: user.email, password: "" },
  });

  const save = async (patch: ProfileUpdate, message: string) => {
    try {
      await updateProfile.mutateAsync(patch);
      toast.success(message);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const onAvatarPicked = async (file?: File) => {
    if (!file) return;
    try {
      const avatar = await upload.mutateAsync(file);
      await save({ avatar }, "Profile photo updated");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <Card className="p-6 md:p-8">
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="group relative shrink-0 rounded-full"
          aria-label="Change profile photo"
          disabled={upload.isPending}
        >
          <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="size-20 rounded-full object-cover" />
          <span className="absolute inset-0 grid place-items-center rounded-full bg-black/40 text-white opacity-0 transition group-hover:opacity-100">
            <Camera className="size-5" />
          </span>
          {upload.isPending && <span className="absolute inset-0 animate-pulse rounded-full bg-white/50" />}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onAvatarPicked(e.target.files?.[0])} />
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold">{user.username}</h2>
          <p className="truncate text-sm text-zinc-500">{user.email}</p>
        </div>
      </div>

      <form
        noValidate
        className="mt-8 grid gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit(async ({ password, ...rest }) => {
          await save(password ? { ...rest, password } : rest, "Profile saved");
          reset({ ...rest, password: "" });
        })}
      >
        <Field label="Username" error={formState.errors.username?.message}>
          {(a) => <Input {...a} autoComplete="username" {...register("username")} />}
        </Field>
        <Field label="Email" error={formState.errors.email?.message}>
          {(a) => <Input {...a} type="email" autoComplete="email" {...register("email")} />}
        </Field>
        <Field label="New password" hint="Leave empty to keep your current password" error={formState.errors.password?.message} className="sm:col-span-2">
          {(a) => <PasswordInput {...a} autoComplete="new-password" {...register("password")} />}
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" loading={updateProfile.isPending} disabled={!formState.isDirty}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  );
}

function MyListings({ userId }: { userId: string }) {
  const { data: listings, isPending, error } = useOwnerListings(userId);
  const deleteListing = useDeleteListing();
  const [toDelete, setToDelete] = useState<Listing | null>(null);

  return (
    <section id="listings" className="mt-12 scroll-mt-24">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Your listings {listings && <span className="text-zinc-400">({listings.length})</span>}
        </h2>
        <Link to="/listings/new" className={buttonClasses({ size: "sm" })}>
          <Plus className="size-4" /> New listing
        </Link>
      </div>
      <div className="mt-6">
        {isPending ? (
          <ListingGrid>
            {Array.from({ length: 4 }, (_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </ListingGrid>
        ) : error ? (
          <p className="text-red-600">{error.message}</p>
        ) : listings.length === 0 ? (
          <EmptyState
            icon={<House className="size-6" />}
            title="No listings yet"
            description="Share your home with thousands of people looking for a place to live."
            action={
              <Link to="/listings/new" className={buttonClasses()}>
                Create your first listing
              </Link>
            }
          />
        ) : (
          <ListingGrid>
            {listings.map((listing) => (
              <div key={listing._id} className="flex flex-col gap-2">
                <ListingCard listing={listing} />
                <div className="flex gap-2">
                  <Link to={`/listings/${listing._id}/edit`} className={buttonClasses({ size: "sm", variant: "secondary" }) + " flex-1"}>
                    <Pencil className="size-4" /> Edit
                  </Link>
                  <Button size="sm" variant="danger-ghost" className="flex-1" onClick={() => setToDelete(listing)}>
                    <Trash2 className="size-4" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </ListingGrid>
        )}
      </div>
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this listing?"
        description={<>“{toDelete?.title}” will be removed for good.</>}
        confirmLabel="Delete listing"
        loading={deleteListing.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          deleteListing.mutate(toDelete._id, {
            onSuccess: () => {
              toast.success("Listing deleted");
              setToDelete(null);
            },
            onError: (err) => toast.error(err.message),
          })
        }
      />
    </section>
  );
}

export default function ProfilePage() {
  useDocumentTitle("Your profile");
  const user = useCurrentUser()!; // guaranteed by RequireAuth
  const navigate = useNavigate();
  const signOut = useSignOut();
  const deleteAccount = useDeleteAccount(user._id);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Your profile</h1>
        <Button variant="secondary" onClick={() => signOut.mutate(undefined, { onSettled: () => navigate("/") })}>
          <LogOut className="size-4" /> Sign out
        </Button>
      </div>

      <div className="mt-8">
        <ProfileForm user={user} />
      </div>

      <MyListings userId={user._id} />

      <Card className="mt-12 flex flex-col gap-4 p-6 ring-red-200 sm:flex-row sm:items-center sm:justify-between dark:ring-red-900/60">
        <div>
          <h2 className="font-semibold text-red-700 dark:text-red-400">Delete account</h2>
          <p className="text-sm text-zinc-500">Permanently removes your account and all of your listings.</p>
        </div>
        <Button variant="danger" onClick={() => setConfirmDelete(true)}>
          Delete account
        </Button>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete your account?"
        description="Your account and all of your listings will be permanently deleted. This can't be undone."
        confirmLabel="Delete my account"
        loading={deleteAccount.isPending}
        onClose={() => setConfirmDelete(false)}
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
    </div>
  );
}
