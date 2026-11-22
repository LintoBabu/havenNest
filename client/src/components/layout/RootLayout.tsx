import { Outlet, ScrollRestoration, useMatches, useNavigation } from "react-router";
import { GuestSignInPrompt } from "@/features/auth/components/GuestSignInPrompt";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function RootLayout() {
  const navigation = useNavigation();
  const isAuthPage = useMatches().some((match) => match.id === "account-access");
  return (
    <div className="flex min-h-dvh flex-col">
      {navigation.state === "loading" && (
        <div className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-brand-500" role="progressbar" aria-label="Loading page" />
      )}
      {!isAuthPage && <Navbar />}
      <main className={isAuthPage ? "flex flex-1 flex-col" : "flex-1"}>
        <Outlet />
      </main>
      <Footer accountPage={isAuthPage} />
      <GuestSignInPrompt />
      <ScrollRestoration />
    </div>
  );
}
