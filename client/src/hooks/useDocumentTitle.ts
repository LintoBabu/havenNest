import { useEffect } from "react";

/** Sets the browser tab title, e.g. "Search · HavenNest". */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · HavenNest` : "HavenNest · Find your next home";
  }, [title]);
}
