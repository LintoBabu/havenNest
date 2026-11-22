import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { buttonClasses } from "@/components/ui/button-styles";

/** Shown when a page crashes or fails to load, instead of a blank screen. */
export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Unknown error";

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="max-w-md text-sm text-zinc-500">{message}</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => window.location.reload()} className={buttonClasses({ variant: "secondary" })}>
          Reload
        </button>
        <Link to="/" className={buttonClasses()}>
          Go home
        </Link>
      </div>
    </div>
  );
}
