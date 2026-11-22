import { useRef } from "react";
import { Link } from "react-router";
import { CalendarDays, Camera, Loader2, Mail, Plus } from "lucide-react";
import { toast } from "sonner";
import { buttonClasses } from "@/components/ui/button-styles";
import { useImageUpload } from "@/hooks/useImageUpload";
import { responsiveImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { User } from "@/types/api";
import { useUpdateProfile } from "../profile.api";

const COVER = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c";

const memberSince = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

/** Cover image, large avatar with photo upload, name and quick actions. */
export function ProfileHeader({ user }: { user: User }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const upload = useImageUpload();
  const updateProfile = useUpdateProfile(user._id);
  const busy = upload.isPending || updateProfile.isPending;

  const onAvatarPicked = async (file?: File) => {
    if (!file) return;
    try {
      const avatar = await upload.mutateAsync(file);
      await updateProfile.mutateAsync({ avatar });
      toast.success("Profile photo updated");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <section className="overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800">
      <div className="relative h-40 sm:h-52">
        <img {...responsiveImage(COVER, "(min-width: 1280px) 1216px, 100vw", 2000)} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-zinc-950/10 to-transparent" />
      </div>

      <div className="flex flex-col gap-5 px-6 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="relative -mt-14 w-fit sm:-mt-16">
            <img
              src={user.avatar}
              alt=""
              referrerPolicy="no-referrer"
              className="size-28 rounded-full bg-zinc-100 object-cover ring-4 ring-white sm:size-32 dark:bg-zinc-800 dark:ring-zinc-900"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              aria-label="Change profile photo"
              title="Change profile photo"
              className={cn(
                "absolute right-1 bottom-1 grid size-9 place-items-center rounded-full bg-brand-600 text-white shadow-lg ring-4 ring-white transition hover:bg-brand-700 dark:ring-zinc-900",
                busy && "cursor-wait",
              )}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onAvatarPicked(e.target.files?.[0])} />
          </div>
          <div className="min-w-0 pb-1 sm:pt-4">
            <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{user.username}</h1>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-500">
              <span className="flex items-center gap-1.5">
                <Mail className="size-4" /> {user.email}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-4" /> Member since {memberSince(user.createdAt)}
              </span>
            </div>
          </div>
        </div>
        <Link to="/listings/new" className={buttonClasses()}>
          <Plus className="size-4" /> New listing
        </Link>
      </div>
    </section>
  );
}
