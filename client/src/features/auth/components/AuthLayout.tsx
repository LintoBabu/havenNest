import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { responsiveImage } from "@/lib/images";
import { useCurrentUser } from "../auth.store";

const AUTH_PHOTO = "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0";

/** Split-screen layout for sign-in/sign-up. Signed-in users are sent on their way. */
type AuthLayoutProps = {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  allowSignedIn?: boolean;
};

export function AuthLayout({ title, subtitle, children, allowSignedIn = false }: AuthLayoutProps) {
  const user = useCurrentUser();
  const location = useLocation();
  if (user && !allowSignedIn) return <Navigate to={(location.state as { from?: string } | null)?.from ?? "/"} replace />;

  const { srcSet, sizes } = responsiveImage(AUTH_PHOTO, "56vw", 2000);

  return (
    <div className="relative isolate grid flex-1 lg:min-h-dvh lg:grid-cols-[minmax(0,47fr)_minmax(0,53fr)]">
      <div className="relative z-10 flex flex-col px-5 sm:px-8">
        <header className="mx-auto flex w-full max-w-sm items-center justify-between gap-4 py-5">
          <Logo />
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

      <div aria-hidden className="auth-photo pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] overflow-hidden bg-brand-950 lg:block">
        <picture className="absolute inset-0">
          <source media="(min-width: 64rem)" srcSet={srcSet} sizes={sizes} />
          <img alt="" decoding="async" fetchPriority="high" referrerPolicy="no-referrer" className="size-full object-cover object-[62%_center] dark:brightness-80" />
        </picture>
      </div>
    </div>
  );
}
