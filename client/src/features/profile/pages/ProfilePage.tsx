import { useLocation, useNavigate } from "react-router";
import * as Tabs from "@radix-ui/react-tabs";
import { Heart, House, Inbox, UserRound } from "lucide-react";
import { useCurrentUser } from "@/features/auth/auth.store";
import { useReceivedEnquiries } from "@/features/enquiries/enquiries.api";
import { useOwnerListings } from "@/features/listings/listings.api";
import { useSavedIds } from "@/features/saved/saved.api";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/lib/utils";
import { AccountSettings } from "../components/AccountSettings";
import { Enquiries } from "../components/Enquiries";
import { MyListings } from "../components/MyListings";
import { ProfileHeader } from "../components/ProfileHeader";
import { ProfileStats } from "../components/ProfileStats";
import { SavedHomes } from "../components/SavedHomes";
import { SecuritySettings } from "../components/SecuritySettings";
import { readListingFilter } from "../listing-filters";

const TABS = [
  { value: "account", label: "Account", icon: UserRound },
  { value: "listings", label: "My listings", icon: House },
  { value: "saved", label: "Saved", icon: Heart },
  { value: "enquiries", label: "Enquiries", icon: Inbox },
] as const;

type TabValue = (typeof TABS)[number]["value"];

export default function ProfilePage() {
  useDocumentTitle("Your profile");
  const user = useCurrentUser()!; // guaranteed by RequireAuth
  const { data: listings, error } = useOwnerListings(user._id);
  const { data: savedIds } = useSavedIds();
  const { data: received } = useReceivedEnquiries();
  const unread = received?.filter((e) => !e.readAt).length ?? 0;
  const location = useLocation();
  const navigate = useNavigate();

  // Each tab can be linked directly. The old #security anchor now lands inside Account.
  const hash = location.hash.slice(1);
  const tab: TabValue = TABS.find((section) => section.value === hash)?.value ?? "account";
  const filter = readListingFilter(location.search);

  return (
    <div className="container-page flex flex-col gap-8 py-8">
      <ProfileHeader user={user} canList />
      <ProfileStats listings={listings} activeFilter={tab === "listings" ? filter : undefined} />

      <Tabs.Root
        id={tab}
        className="min-h-[calc(100dvh-5rem)] scroll-mt-20"
        value={tab}
        onValueChange={(value) => navigate({ search: location.search, hash: value }, { replace: true, preventScrollReset: true })}
      >
        <Tabs.List
          aria-label="Profile sections"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-surface p-1.5 ring-1 ring-stroke/65 sm:flex sm:flex-wrap dark:bg-zinc-900 dark:ring-zinc-800"
        >
          {TABS.map(({ value, label, icon: Icon }) => {
            const count = value === "listings" ? listings?.length : value === "saved" ? savedIds?.size : undefined;
            return (
              <Tabs.Trigger
                key={value}
                value={value}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap text-zinc-600 transition sm:flex-none sm:px-4 dark:text-zinc-400",
                  "hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
                  "data-[state=active]:bg-brand-50 data-[state=active]:text-brand-800 dark:data-[state=active]:bg-brand-950 dark:data-[state=active]:text-brand-300",
                )}
              >
                <Icon className="size-4" /> {label}
                {count !== undefined && (
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs tabular-nums dark:bg-zinc-800">
                    {count}
                  </span>
                )}
                {value === "enquiries" && unread > 0 && (
                  <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white tabular-nums">{unread}</span>
                )}
              </Tabs.Trigger>
            );
          })}
        </Tabs.List>

        <Tabs.Content value="listings" className="pt-5 outline-none">
          <MyListings listings={listings} error={error} filter={filter} />
        </Tabs.Content>
        <Tabs.Content value="saved" className="pt-5 outline-none">
          <SavedHomes />
        </Tabs.Content>
        <Tabs.Content value="enquiries" className="pt-5 outline-none">
          <Enquiries />
        </Tabs.Content>
        <Tabs.Content value="account" className="pt-5 outline-none">
          <div className="flex flex-col gap-6">
            <AccountSettings user={user} />
            <SecuritySettings user={user} expandPassword={hash === "security"} />
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
