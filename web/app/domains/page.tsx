"use client";

import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { AddDomainDialog } from "@/components/add-domain-dialog";
import { AppShell } from "@/components/app-shell";
import { DomainTable } from "@/components/domain-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { createDomain, fetchDomains } from "@/lib/api";
import { getStoredToken } from "@/lib/auth";
import type { CreateDomainPayload, Domain } from "@/lib/types";

export default function DomainsPage() {
  const ready = useAuthGuard();
  const [domains, setDomains] = useState<Domain[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDomains = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const items = await fetchDomains(token);
      setDomains(items);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Failed to load domains");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    void loadDomains();
  }, [loadDomains, ready]);

  const handleCreate = async (payload: CreateDomainPayload) => {
    const token = getStoredToken();
    if (!token) {
      throw new Error("Missing authentication token");
    }

    const created = await createDomain(payload, token);
    setDomains((current) => [created, ...current]);
    setOpen(false);
  };

  if (!ready) {
    return null;
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <Badge variant="outline">Domains</Badge>
            <div className="space-y-2">
              <h1 className="text-4xl font-semibold tracking-tight text-night">Provision domains through the Ubuntu system layer.</h1>
              <p className="max-w-2xl text-sm leading-6 text-slate">
                Each creation request persists the domain first, then runs the filesystem and panel-selected provisioning
                flow through a dedicated backend service.
              </p>
            </div>
          </div>

          <Button onClick={() => setOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add domain
          </Button>
        </section>

        <Card className="border border-white/60">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold text-night">Managed domains</CardTitle>
            <span className="text-sm text-slate">{domains.length} total</span>
          </CardHeader>
          <CardContent className="space-y-4">
            {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
            <DomainTable domains={domains} loading={loading} />
          </CardContent>
        </Card>

        <AddDomainDialog open={open} onClose={() => setOpen(false)} onSubmit={handleCreate} />
      </div>
    </AppShell>
  );
}
