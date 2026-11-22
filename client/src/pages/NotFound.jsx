import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="max-w-lg mx-auto p-3 text-center py-20">
      <p className="text-6xl font-bold text-slate-300">404</p>
      <h1 className="text-2xl font-semibold text-slate-700 mt-4">Page not found</h1>
      <p className="text-slate-500 mt-2">The page you&apos;re looking for doesn&apos;t exist or was removed.</p>
      <Link to="/" className="inline-block mt-6 bg-slate-700 text-white px-5 py-3 rounded-lg hover:opacity-95">
        Back to home
      </Link>
    </main>
  );
}
