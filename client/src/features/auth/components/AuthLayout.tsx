import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { BadgeCheck, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { responsiveImage } from "@/lib/images";
import { useCurrentUser } from "../auth.store";

const HERO = "https://images.unsplash.com/photo-1613490493576-7fde63acd811";

const HIGHLIGHTS = [
  { icon: BadgeCheck, text: "Homes listed directly by their owners" },
  { icon: MapPin, text: "Kochi, Thiruvananthapuram, Bengaluru and more" },
  { icon: ShieldCheck, text: "Secure sessions and Argon2-protected passwords" },
];

/** Split-screen layout for sign-in/sign-up. Signed-in users are sent on their way. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  const user = useCurrentUser();
  const location = useLocation();
  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? "/"} replace />;

  return (
    <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.1fr]">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm animate-fade-in">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-zinc-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden select-none lg:m-4 lg:block lg:rounded-[2rem]">
        <img {...responsiveImage(HERO, "55vw", 2000)} alt="" decoding="async" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/40 to-zinc-950/10" />

        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <div className="w-fit rounded-2xl bg-white/90 px-3 py-2 text-zinc-900 shadow-lg backdrop-blur">
            <Logo />
          </div>

          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm ring-1 ring-white/25 backdrop-blur">
              <Sparkles className="size-4 text-brand-300" /> 24 homes across 9 cities
            </span>
            <h2 className="max-w-md text-4xl font-semibold tracking-tight text-balance">
              Your next home is a few clicks away.
            </h2>
            <ul className="space-y-3">
              {HIGHLIGHTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-white/85">
                  <span className="grid size-8 place-items-center rounded-lg bg-white/15 backdrop-blur">
                    <Icon className="size-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
