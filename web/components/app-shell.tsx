"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";

import { BrandMark } from "@/components/brand-mark";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { clearSession, getStoredUser } from "@/lib/auth";
import { APP_VERSION } from "@/lib/version";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = getStoredUser();

  const handleLogout = () => {
    clearSession();
    router.push("/login");
  };

  return (
    <div className="min-h-screen px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1600px] gap-4">
        <Sidebar />

        <div className="flex min-h-full flex-1 flex-col rounded-[2rem] border border-white/70 panel-surface shadow-panel">
          <header className="flex flex-col gap-4 border-b border-black/5 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <BrandMark className="text-night" compact />
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-night">Ubuntu-first control plane daemon</h2>
              <p className="mt-2 text-xs uppercase tracking-[0.24em] text-slate">Version {APP_VERSION}</p>
            </div>

            <nav className="flex gap-2 lg:hidden">
              <Link className="rounded-2xl border border-black/10 bg-white/70 px-4 py-2 text-sm text-night" href="/">
                Dashboard
              </Link>
              <Link className="rounded-2xl border border-black/10 bg-white/70 px-4 py-2 text-sm text-night" href="/domains">
                Domains
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-black/5 bg-white/70 px-4 py-2 text-right">
                <div className="text-sm font-medium text-night">{user?.email ?? "Authenticated user"}</div>
                <div className="text-xs uppercase tracking-[0.24em] text-slate">{user?.role ?? "admin"}</div>
              </div>
              <Button variant="ghost" onClick={handleLogout}>
                Sign out
              </Button>
            </div>
          </header>

          <main className="dashboard-grid flex-1 px-6 py-8">{children}</main>
          <footer className="flex items-center justify-between rounded-b-[2rem] border-t border-black/5 px-6 py-4 text-xs uppercase tracking-[0.18em] text-slate">
            <span>ForgePanel v{APP_VERSION}</span>
            <span>Forged for Ubuntu operators</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
