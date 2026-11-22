import { Building2, House, KeyRound, Tag } from "lucide-react";
import { Skeleton } from "@/components/ui/Feedback";
import type { Listing } from "@/types/api";

/** At-a-glance numbers about the owner's listings. */
export function ProfileStats({ listings }: { listings?: Listing[] }) {
  if (!listings) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  const stats = [
    { icon: House, label: "Total listings", value: listings.length },
    { icon: KeyRound, label: "For rent", value: listings.filter((l) => l.type === "rent").length },
    { icon: Building2, label: "For sale", value: listings.filter((l) => l.type === "sale").length },
    { icon: Tag, label: "Active offers", value: listings.filter((l) => l.offer).length },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <Icon className="size-5" />
          </span>
          <div>
            <p className="text-2xl font-semibold tabular-nums">{value}</p>
            <p className="text-sm text-zinc-500">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
