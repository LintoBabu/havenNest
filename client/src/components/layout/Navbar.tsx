import { useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router";
import { Menu, Plus, Search, X } from "lucide-react";
import { buttonClasses } from "@/components/ui/button-styles";
import { useCurrentUser } from "@/features/auth/auth.store";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { to: "/search", label: "Explore" },
  { to: "/search?type=rent", label: "Rent" },
  { to: "/search?type=sale", label: "Buy" },
  { to: "/about", label: "About" },
];

/** Remounted (via `key`) whenever the URL's search term changes, so it always starts in sync. */
function SearchBox({ className }: { className?: string }) {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const navigate = useNavigate();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    if (q.trim()) next.set("q", q.trim());
    else next.delete("q");
    navigate(`/search?${next.toString()}`);
  };

  return (
    <form onSubmit={onSubmit} role="search" className={cn("relative select-none", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search city, area or title"
        aria-label="Search listings"
        className="h-10 w-full rounded-xl bg-zinc-100 pr-3 pl-10 text-sm ring-1 ring-transparent transition placeholder:text-zinc-500 focus:bg-white focus:ring-brand-500 focus:outline-none dark:bg-zinc-900 dark:focus:bg-zinc-900"
      />
    </form>
  );
}

function UserMenu() {
  const user = useCurrentUser();
  if (!user) {
    return (
      <>
        <ThemeToggle />
        <Link to="/sign-in" className={buttonClasses({ size: "sm" })}>
          Sign in
        </Link>
      </>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Link to="/listings/new" className={cn(buttonClasses({ size: "sm", variant: "secondary" }), "hidden xl:inline-flex")}>
        <Plus className="size-4" /> List property
      </Link>
      <AccountMenu user={user} />
    </div>
  );
}

export function Navbar() {
  const location = useLocation();
  const [params] = useSearchParams();
  const searchKey = params.get("q") ?? "";
  // The menu belongs to the page it was opened on, so it closes by itself after navigating
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === location.key;
  const toggleMenu = () => setMenuOpenOn(menuOpen ? null : location.key);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-xl dark:border-zinc-800/70 dark:bg-zinc-950/80">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <SearchBox key={searchKey} className="ml-auto hidden w-72 md:block" />
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <UserMenu />
          <button
            type="button"
            onClick={toggleMenu}
            className="grid size-10 place-items-center rounded-xl hover:bg-zinc-100 lg:hidden dark:hover:bg-zinc-800"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="animate-fade-in border-t border-zinc-200 lg:hidden dark:border-zinc-800">
          <div className="container-page flex flex-col gap-1 py-4">
            <SearchBox key={searchKey} className="mb-3 md:hidden" />
            {NAV_LINKS.map((link) => (
              <Link key={link.label} to={link.to} className="rounded-lg px-3 py-2.5 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800">
                {link.label}
              </Link>
            ))}
            <Link to="/listings/new" className="rounded-lg px-3 py-2.5 font-medium text-brand-700 hover:bg-zinc-100 dark:text-brand-400 dark:hover:bg-zinc-800">
              List your property
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
