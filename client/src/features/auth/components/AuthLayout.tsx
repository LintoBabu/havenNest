import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { responsiveImage } from "@/lib/images";
import { useCurrentUser } from "../auth.store";

const AUTH_VISUALS = {
  signIn: {
    src: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9",
    title: "Your next home is a few clicks away.",
    description: "Pick up where you left off with your saved homes and enquiries.",
    position: "object-[55%_center]",
  },
  signUp: {
    src: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
    title: "Find a place that feels like home.",
    description: "Explore homes across Kerala and beyond. Save your favourites and contact owners directly.",
    position: "object-[62%_center]",
  },
};

/** Split-screen layout for sign-in/sign-up. Signed-in users are sent on their way. */
type AuthLayoutProps = {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  allowSignedIn?: boolean;
  visual?: keyof typeof AUTH_VISUALS;
};

export function AuthLayout({ title, subtitle, children, allowSignedIn = false, visual = "signIn" }: AuthLayoutProps) {
  const user = useCurrentUser();
  const location = useLocation();
  if (user && !allowSignedIn) return <Navigate to={(location.state as { from?: string } | null)?.from ?? "/"} replace />;

  const photo = AUTH_VISUALS[visual];
  const { srcSet, sizes } = responsiveImage(photo.src, "57vw", 2000);

  return (
    <div className="auth-stage relative isolate grid flex-1 lg:min-h-[calc(100dvh-2rem)] lg:grid-cols-[minmax(0,47fr)_minmax(0,53fr)]">
      <div className="relative z-10 flex flex-col px-5 sm:px-8">
        <header className="mx-auto flex w-full max-w-sm items-center justify-between gap-4 py-5">
          <Logo linked={false} />
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center pt-5 pb-10">
          <div className="w-full max-w-sm">
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>

      <aside className="absolute inset-y-0 right-0 hidden w-[57%] lg:block">
        <div aria-hidden className="auth-photo absolute inset-0 overflow-hidden bg-brand-950">
          <picture className="absolute inset-0">
            <source media="(min-width: 64rem)" srcSet={srcSet} sizes={sizes} />
            <img alt="" decoding="async" fetchPriority="high" referrerPolicy="no-referrer" className={`size-full object-cover dark:brightness-80 ${photo.position}`} />
          </picture>
          <div className="auth-photo-shade absolute inset-0" />
        </div>
        <div className="absolute top-[10%] right-8 left-[27%] flex flex-col items-end text-right text-white xl:right-14">
          <h2 className="max-w-md text-3xl leading-tight font-semibold tracking-tight text-balance xl:text-4xl">
            {photo.title}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/90 xl:text-base">{photo.description}</p>
        </div>
      </aside>
    </div>
  );
}
