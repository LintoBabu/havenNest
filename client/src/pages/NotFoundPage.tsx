import { Link } from "react-router";
import { buttonClasses } from "@/components/ui/button-styles";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <div className="container-page flex flex-col items-center py-28 text-center">
      <p className="text-7xl font-bold tracking-tighter text-brand-600/20">404</p>
      <h1 className="mt-4 text-2xl font-semibold">This page doesn&apos;t exist</h1>
      <p className="mt-2 text-zinc-500">It may have been moved, or the link might be wrong.</p>
      <Link to="/" className={buttonClasses() + " mt-8"}>
        Back to home
      </Link>
    </div>
  );
}
