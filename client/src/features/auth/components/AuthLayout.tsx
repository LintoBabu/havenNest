import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { responsiveImage } from "@/lib/images";
import { useCurrentUser } from "../auth.store";

const HERO = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c";

/** Split-screen layout for sign-in/sign-up. Signed-in users are sent on their way. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  const user = useCurrentUser();
  const location = useLocation();
  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? "/"} replace />;

  return (
    <div className="container-page grid min-h-[calc(100dvh-4rem)] items-center gap-12 py-10 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-sm animate-fade-in">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-zinc-500">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
      <div className="relative hidden h-[560px] overflow-hidden rounded-[2rem] lg:block">
        <img {...responsiveImage(HERO, "50vw", 1280)} alt="" decoding="async" className="size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-zinc-950/10" />
        <blockquote className="absolute right-8 bottom-8 left-8 text-white">
          <p className="text-2xl font-medium">“Found our first family home in a week. HavenNest made it effortless.”</p>
          <footer className="mt-3 text-sm text-white/70">Sample testimonial</footer>
        </blockquote>
      </div>
    </div>
  );
}
