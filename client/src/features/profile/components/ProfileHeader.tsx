import { Link } from "react-router";
import { CalendarDays, Mail, Plus } from "lucide-react";
import { buttonClasses } from "@/components/ui/button-styles";
import type { MemberProfile } from "@/types/api";

const memberSince = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

/** Account identity and listing shortcut, with the HavenNest mark as a backdrop. */
export function ProfileHeader({ user, canList = false }: { user: MemberProfile["member"] & { email?: string }; canList?: boolean }) {
  return (
    <section className="relative isolate flex flex-col gap-4 overflow-hidden rounded-[var(--radius-card)] bg-linear-to-br from-brand-950 via-brand-900 to-brand-800 p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <img
        src="/favicon.svg"
        alt=""
        className="pointer-events-none absolute -top-14 -right-12 -z-10 size-52 rotate-12 opacity-20 sm:-top-20 sm:right-32 sm:size-72"
      />
      <div className="flex min-w-0 items-center gap-4">
        <img
          src={user.avatar}
          alt=""
          referrerPolicy="no-referrer"
          className="size-16 shrink-0 rounded-full bg-brand-800 object-cover ring-2 ring-white/45 sm:size-20"
        />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{user.displayName || user.username}</h1>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-100">
            {user.displayName && <span>@{user.username}</span>}
            {user.email && (
              <span className="flex min-w-0 items-center gap-1.5">
                <Mail className="size-4 shrink-0" aria-hidden /> <span className="truncate">{user.email}</span>
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4 shrink-0" aria-hidden /> Member since {memberSince(user.createdAt)}
            </span>
          </div>
        </div>
      </div>
      {canList && (
        <Link to="/listings/new" className={buttonClasses({ variant: "secondary" }) + " w-fit shrink-0"}>
          <Plus className="size-4" aria-hidden /> New listing
        </Link>
      )}
    </section>
  );
}
