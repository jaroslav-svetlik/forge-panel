"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { BrandMark } from "@/components/brand-mark";
import { loginRequest } from "@/lib/api";
import { getStoredToken, saveSession } from "@/lib/auth";
import type { LoginPayload } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [payload, setPayload] = useState<LoginPayload>({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getStoredToken()) {
      router.replace("/");
    }
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await loginRequest(payload);
      saveSession(response.token, response.user);
      router.push("/");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10">
      <div className="absolute inset-0 dashboard-grid opacity-30" />
      <div className="absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(201,138,66,0.22),transparent_62%)] blur-3xl" />
      <div className="panel-surface-strong forge-glow relative z-10 w-full max-w-md rounded-[2rem] border border-white/70 p-8 shadow-panel">
        <div className="mb-8 space-y-4">
          <div className="inline-flex rounded-[1.4rem] bg-transparent text-night">
            <BrandMark showWordmark={false} />
          </div>
          <div className="space-y-2">
            <BrandMark className="text-night" />
            <h1 className="text-3xl font-semibold tracking-tight text-night">Operator access for the daemon control plane.</h1>
          </div>
          <p className="text-sm leading-6 text-slate">
            Sign in with the bootstrap administrator from the backend environment. In local development that is driven by
            <code className="mx-1 rounded bg-white/80 px-1.5 py-0.5 text-xs">ADMIN_EMAIL</code>
            and
            <code className="mx-1 rounded bg-white/80 px-1.5 py-0.5 text-xs">ADMIN_PASSWORD</code>.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm text-night">
            <span>Email</span>
            <input
              className="w-full rounded-2xl border border-black/10 bg-white/90 px-4 py-3 outline-none transition focus:border-night/30 focus:ring-4 focus:ring-night/5"
              type="email"
              value={payload.email}
              onChange={(event) => setPayload((current) => ({ ...current, email: event.target.value }))}
              placeholder="admin@localhost"
              required
            />
          </label>

          <label className="block space-y-2 text-sm text-night">
            <span>Password</span>
            <input
              className="w-full rounded-2xl border border-black/10 bg-white/90 px-4 py-3 outline-none transition focus:border-night/30 focus:ring-4 focus:ring-night/5"
              type="password"
              value={payload.password}
              onChange={(event) => setPayload((current) => ({ ...current, password: event.target.value }))}
              placeholder="ChangeMe123!"
              required
            />
          </label>

          {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#111827,#20285d_58%,#c98a42_160%)] px-4 py-3 text-sm font-medium text-ink transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-xs leading-5 text-slate">
          This phase-one UI uses client-side JWT storage for speed. In a later hardening pass, this can move to
          HttpOnly cookie sessions or a token refresh flow.
        </p>

        <div className="mt-6 text-xs text-slate">
          Need the API first? Start the daemon and point
          <code className="mx-1 rounded bg-white/80 px-1.5 py-0.5">NEXT_PUBLIC_API_BASE_URL</code>
          to it.
          <Link className="ml-1 underline decoration-dune underline-offset-4" href="/">
            Open dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
