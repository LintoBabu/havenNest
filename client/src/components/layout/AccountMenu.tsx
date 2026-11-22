import { Link, useNavigate } from "react-router";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, Heart, House, Inbox, LogOut, Moon, Plus, Sun, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useSignOut } from "@/features/auth/auth.api";
import type { User } from "@/types/api";
import { useResolvedTheme, useTheme, type Theme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

const itemClass = cn(
  "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none select-none",
  "text-zinc-700 data-[highlighted]:bg-surface-muted data-[highlighted]:text-zinc-900 dark:text-zinc-300 dark:data-[highlighted]:bg-zinc-800 dark:data-[highlighted]:text-white",
);

const THEMES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

/** Avatar button that opens a menu with account links, theme choice and sign out. */
export function AccountMenu({ user }: { user: User }) {
  const navigate = useNavigate();
  const signOut = useSignOut();
  const theme = useResolvedTheme();
  const setTheme = useTheme((state) => state.setTheme);

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Account menu"
        className="rounded-full ring-2 ring-transparent transition outline-none hover:ring-brand-400 focus-visible:ring-brand-500 data-[state=open]:ring-brand-500"
      >
        <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="size-9 rounded-full object-cover" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-64 rounded-2xl bg-surface p-1.5 shadow-xl ring-1 shadow-zinc-950/10 ring-stroke data-[state=open]:animate-pop-in dark:bg-zinc-900 dark:ring-zinc-800"
        >
          <div className="flex items-center gap-3 px-2.5 py-2">
            <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="size-10 rounded-full object-cover" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.displayName || user.username}</p>
              <p className="truncate text-xs text-zinc-500">{user.email}</p>
            </div>
          </div>
          <Menu.Separator className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />
          <Menu.Item asChild className={itemClass}>
            <Link to="/profile#account">
              <UserRound className="size-4" /> Profile
            </Link>
          </Menu.Item>
          <Menu.Item asChild className={itemClass}>
            <Link to="/profile#listings">
              <House className="size-4" /> My listings
            </Link>
          </Menu.Item>
          <Menu.Item asChild className={itemClass}>
            <Link to="/profile#saved">
              <Heart className="size-4" /> Saved homes
            </Link>
          </Menu.Item>
          <Menu.Item asChild className={itemClass}>
            <Link to="/profile#enquiries">
              <Inbox className="size-4" /> Enquiries
            </Link>
          </Menu.Item>
          <Menu.Item asChild className={itemClass}>
            <Link to="/listings/new">
              <Plus className="size-4" /> List a property
            </Link>
          </Menu.Item>
          <Menu.Separator className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />
          <Menu.Label className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-zinc-500">Theme</Menu.Label>
          <Menu.RadioGroup value={theme} onValueChange={(v) => setTheme(v as Theme)}>
            {THEMES.map(({ value, label, icon: Icon }) => (
              <Menu.RadioItem key={value} value={value} className={itemClass}>
                <Icon className="size-4" /> {label}
                <Menu.ItemIndicator className="ml-auto">
                  <Check className="size-4 text-brand-600 dark:text-brand-400" />
                </Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
          <Menu.Separator className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />
          <Menu.Item
            className={cn(itemClass, "text-red-600 data-[highlighted]:bg-red-50 data-[highlighted]:text-red-700 dark:text-red-400 dark:data-[highlighted]:bg-red-950/50")}
            onSelect={() =>
              signOut.mutate(undefined, {
                onSettled: () => {
                  toast.success("Signed out");
                  navigate("/");
                },
              })
            }
          >
            <LogOut className="size-4" /> Sign out
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
