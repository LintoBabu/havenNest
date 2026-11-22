import { useId, useLayoutEffect, useRef } from "react";
import { createPath, useBlocker, useLocation, useNavigate } from "react-router";
import { ArrowRight, KeyRound, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCurrentUser } from "../auth.store";

const ACCOUNT_PATHS = new Set(["/sign-in", "/sign-up", "/forgot-password", "/reset-password"]);

type PromptProps = {
  onClose: () => void;
  onContinue: (path: "/sign-in" | "/sign-up") => void;
};

function SignInDialog({ onClose, onContinue }: PromptProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(calc(100%-2rem),25rem)] overflow-y-auto rounded-3xl bg-surface p-0 text-zinc-900 shadow-2xl ring-1 ring-stroke backdrop:bg-zinc-950/55 backdrop:backdrop-blur-sm dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-800"
    >
      <div className="relative p-6 text-center sm:p-8">
        <Button
          variant="ghost"
          size="icon"
          type="button"
          aria-label="Close sign-in prompt"
          className="absolute top-3 right-3"
          onClick={onClose}
        >
          <X className="size-5" aria-hidden />
        </Button>
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
          <KeyRound className="size-5" aria-hidden />
        </div>
        <h2 id={titleId} className="mt-4 text-xl font-semibold tracking-tight">Sign in to continue</h2>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Sign in or create a free HavenNest account to explore homes and contact owners.
        </p>
        <div className="mt-6 grid gap-2">
          <Button type="button" onClick={() => onContinue("/sign-in")}>
            Sign in <ArrowRight className="size-4" aria-hidden />
          </Button>
          <Button type="button" variant="secondary" onClick={() => onContinue("/sign-up")}>Create account</Button>
          <Button type="button" variant="ghost" onClick={onClose}>Keep browsing Home</Button>
        </div>
      </div>
    </dialog>
  );
}

export function GuestSignInPrompt() {
  const user = useCurrentUser();
  const location = useLocation();
  const navigate = useNavigate();
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    const nextPath = nextLocation.pathname.toLowerCase().replace(/\/+$/, "") || "/";
    return !user && currentLocation.pathname === "/" && nextPath !== "/" && !ACCOUNT_PATHS.has(nextPath);
  });
  const request = location.pathname === "/" ? (location.state as { signInFor?: string } | null)?.signInFor : undefined;
  const destination = blocker.state === "blocked" ? createPath(blocker.location) : request;

  if (user || !destination) return null;

  const dismiss = () => {
    if (blocker.state === "blocked") blocker.reset();
    if (request) void navigate("/", { replace: true, preventScrollReset: true });
  };

  return (
    <SignInDialog onClose={dismiss} onContinue={(path) => {
      if (blocker.state === "blocked") blocker.reset();
      void navigate(path, { replace: Boolean(request), state: { from: destination } });
    }} />
  );
}
