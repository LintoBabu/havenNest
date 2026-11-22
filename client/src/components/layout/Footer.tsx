import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

const GITHUB_PROFILE = "https://github.com/LintoBabu";

/** GitHub mark (brand icons aren't part of lucide). */
const GitHubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { to: "/search?type=rent", label: "Homes for rent" },
      { to: "/search?type=sale", label: "Homes for sale" },
      { to: "/search?offer=true", label: "Special offers" },
    ],
  },
  {
    title: "Owners",
    links: [
      { to: "/listings/new", label: "List a property" },
      { to: "/profile#listings", label: "Manage listings" },
      { to: "/profile#enquiries", label: "Enquiries" },
    ],
  },
  { title: "Company", links: [{ to: "/about", label: "About HavenNest" }] },
];

export function Footer({ accountPage = false }: { accountPage?: boolean }) {
  return (
    <footer className={cn("border-t border-stroke/65 bg-surface-muted dark:border-zinc-800 dark:bg-zinc-950", !accountPage && "mt-24")}>
      <div className={cn(
        "container-page grid sm:grid-cols-2",
        accountPage ? "gap-5 py-6 sm:items-center" : "gap-10 py-12 lg:grid-cols-5",
      )}>
        <div className={cn(!accountPage && "lg:col-span-2")}>
          <Logo linked={!accountPage} />
          <p className={cn("text-sm", accountPage
            ? "mt-2 max-w-sm text-zinc-600 dark:text-zinc-400"
            : "mt-4 max-w-xs text-zinc-500")}>
            {accountPage
              ? "HavenNest connects people looking to rent or buy a home with property owners across India."
              : "Find a place you'll love to live, or list your own home in minutes."}
          </p>
          <div className={accountPage ? "mt-3" : "mt-5"}>
            <a
              href={GITHUB_PROFILE}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ring-1 ring-stroke transition hover:bg-surface dark:ring-zinc-800 dark:hover:bg-zinc-900"
            >
              <GitHubIcon className="size-4" /> LintoBabu
            </a>
          </div>
        </div>
        {accountPage ? (
          <p className="max-w-xs text-sm leading-relaxed text-zinc-600 sm:justify-self-end sm:text-right dark:text-zinc-400">
            Sign in to view listing details, save homes, and contact owners.
          </p>
        ) : COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="text-sm font-semibold">{col.title}</h3>
            <ul className="mt-3 space-y-2">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-zinc-500 transition hover:text-zinc-900 dark:hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={cn(
        "container-page flex flex-col gap-2 border-t border-stroke/65 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800",
        accountPage ? "py-4" : "py-6",
      )}>
        <span>© {new Date().getFullYear()} HavenNest · A portfolio project</span>
        <span>
          Designed &amp; built by{" "}
          <a href={GITHUB_PROFILE} target="_blank" rel="noreferrer" className="font-medium text-zinc-700 hover:underline dark:text-zinc-300">
            Linto Babu
          </a>
        </span>
      </div>
    </footer>
  );
}
