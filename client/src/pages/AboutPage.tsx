import { Database, KeyRound, Layers, Server, TestTube2, Workflow } from "lucide-react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const STACK = [
  { icon: Layers, title: "Front end", text: "React 19 + React Compiler, TypeScript 7, Vite 8, React Router 8, TanStack Query, Zustand, React Hook Form, Tailwind CSS v4" },
  { icon: Server, title: "API", text: "Node.js 26, Express 5, TypeScript 7, Zod validation, feature-based structure with REST routes" },
  { icon: Database, title: "Data", text: "MongoDB with Mongoose, Cloudinary for image storage" },
  { icon: KeyRound, title: "Auth", text: "JWT (jose) in httpOnly cookies, Argon2id password hashing, optional Google sign-in via Firebase" },
  { icon: TestTube2, title: "Testing", text: "Vitest + Supertest API tests on an in-memory MongoDB, React Testing Library" },
  { icon: Workflow, title: "Tooling", text: "pnpm workspaces, ESLint, strict TypeScript, Docker Compose, GitHub Actions CI" },
];

export default function AboutPage() {
  useDocumentTitle("About");
  return (
    <div className="container-page max-w-4xl py-16">
      <p className="text-sm font-semibold text-brand-700 dark:text-brand-400">About</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Homes, without the hassle.</h1>
      <p className="mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
        HavenNest is a property marketplace where people rent or buy homes directly from their owners. Owners create
        listings with photos and prices in minutes; anyone can search, filter and get in touch.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">
        It&apos;s a full-stack portfolio project built by Linto Babu to show production-style practices end to end:
        typed code on both sides, validated input, secure sessions, automated tests and a clean, accessible UI with
        dark mode.
      </p>

      <h2 className="mt-14 text-2xl font-semibold tracking-tight">How it&apos;s built</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {STACK.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800">
            <Icon className="size-5 shrink-0 text-brand-600 dark:text-brand-400" />
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-zinc-500">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
