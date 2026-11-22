import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { BadgeCheck, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { AuthSlideshow } from "./AuthSlideshow";
import { useCurrentUser } from "../auth.store";

const HIGHLIGHTS = [
  { icon: BadgeCheck, text: "Homes listed directly by their owners" },
  { icon: MapPin, text: "Kochi, Thiruvananthapuram, Bengaluru and more" },
  { icon: ShieldCheck, text: "Secure sessions and Argon2-protected passwords" },
];

/** Split-screen layout for sign-in/sign-up. Signed-in users are sent on their way. */
type AuthLayoutProps = {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  /** Which slideshow photo to start on, so sign-in and sign-up look different. */
  slide?: number;
};

export function AuthLayout({ title, subtitle, children, slide = 0 }: AuthLayoutProps) {
  const user = useCurrentUser();
  const location = useLocation();
  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? "/"} replace />;

  return (
    <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.1fr]">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-zinc-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-zinc-900 select-none lg:m-4 lg:block lg:rounded-[2rem]">
        <AuthSlideshow startIndex={slide} />

        {/* pointer-events-none so hovering the text still pauses the slideshow underneath */}
        <div className="pointer-events-none relative flex h-full flex-col justify-between p-10 text-white">
          {/* Small glass badge in the corner: branding without covering the photo */}
          <div className="pointer-events-auto w-fit rounded-full bg-zinc-950/30 py-1.5 pr-3.5 pl-1.5 ring-1 ring-white/20 backdrop-blur-md">
            <Logo size="sm" tone="light" />
          </div>

          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm ring-1 ring-white/25 backdrop-blur">
              <Sparkles className="size-4 text-brand-300" /> 24 homes across 9 cities
            </span>
            <h2 className="max-w-md text-4xl font-semibold tracking-tight text-balance">
              Your next home is a few clicks away.
            </h2>
            <ul className="space-y-3 pb-14">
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
