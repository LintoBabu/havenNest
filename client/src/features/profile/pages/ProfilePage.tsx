import { useLocation, useNavigate } from "react-router";
import * as Tabs from "@radix-ui/react-tabs";
import { House, ShieldCheck, UserRound } from "lucide-react";
import { useCurrentUser } from "@/features/auth/auth.store";
import { useOwnerListings } from "@/features/listings/listings.api";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/lib/utils";
import { AccountSettings } from "../components/AccountSettings";
import { MyListings } from "../components/MyListings";
import { ProfileHeader } from "../components/ProfileHeader";
import { ProfileStats } from "../components/ProfileStats";
import { SecuritySettings } from "../components/SecuritySettings";

const TABS = [
  { value: "listings", label: "My listings", icon: House },
  { value: "account", label: "Account", icon: UserRound },
  { value: "security", label: "Security", icon: ShieldCheck },
] as const;

type TabValue = (typeof TABS)[number]["value"];

export default function ProfilePage() {
  useDocumentTitle("Your profile");
  const user = useCurrentUser()!; // guaranteed by RequireAuth
  const { data: listings, error } = useOwnerListings(user._id);
  const location = useLocation();
  const navigate = useNavigate();

  // The tab lives in the URL hash (#account, #security) so it can be linked to and survives reloads
  const hash = location.hash.slice(1);
  const tab: TabValue = TABS.some((t) => t.value === hash) ? (hash as TabValue) : "listings";

  return (
    <div className="container-page flex flex-col gap-8 py-8">
      <ProfileHeader user={user} />
      <ProfileStats listings={listings} />

      <Tabs.Root value={tab} onValueChange={(value) => navigate({ hash: value }, { replace: true })}>
        <Tabs.List
          aria-label="Profile sections"
          className="flex gap-1 overflow-x-auto border-b border-zinc-200 dark:border-zinc-800"
        >
          {TABS.map(({ value, label, icon: Icon }) => (
            <Tabs.Trigger
              key={value}
              value={value}
              className={cn(
                "-mb-px flex items-center gap-2 border-b-2 border-transparent px-4 py-3 text-sm font-medium whitespace-nowrap text-zinc-500 transition outline-none",
                "hover:text-zinc-900 focus-visible:text-zinc-900 dark:hover:text-white",
                "data-[state=active]:border-brand-600 data-[state=active]:text-zinc-900 dark:data-[state=active]:border-brand-400 dark:data-[state=active]:text-white",
              )}
            >
              <Icon className="size-4" /> {label}
              {value === "listings" && listings && (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs tabular-nums dark:bg-zinc-800">
                  {listings.length}
                </span>
              )}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="listings" className="animate-fade-in pt-6 outline-none">
          <MyListings listings={listings} error={error} />
        </Tabs.Content>
        <Tabs.Content value="account" className="animate-fade-in pt-6 outline-none">
          <AccountSettings user={user} />
        </Tabs.Content>
        <Tabs.Content value="security" className="animate-fade-in pt-6 outline-none">
          <SecuritySettings user={user} />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
