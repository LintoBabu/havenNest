import { Link } from "react-router";
import { Logo } from "./Logo";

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
      { to: "/profile", label: "Manage listings" },
    ],
  },
  { title: "Company", links: [{ to: "/about", label: "About HavenNest" }] },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-zinc-500">
            Find a place you&apos;ll love to live, or list your own home in minutes.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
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
          </div>
        ))}
      </div>
      <div className="container-page border-t border-zinc-200 py-6 text-xs text-zinc-500 dark:border-zinc-800">
        © {new Date().getFullYear()} HavenNest · A portfolio project by Linto Babu
      </div>
    </footer>
  );
}
