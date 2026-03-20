"use client";

import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { CreateDomainPayload } from "@/lib/types";

type AddDomainDialogProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateDomainPayload) => Promise<void>;
};

const initialState: CreateDomainPayload = {
  domainName: "",
  phpVersion: "8.2",
  sslEnabled: false
};

export function AddDomainDialog({ open, onClose, onSubmit }: AddDomainDialogProps) {
  const [payload, setPayload] = useState<CreateDomainPayload>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(payload);
      setPayload(initialState);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to create domain");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      setError(null);
      setPayload(initialState);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} title="Add domain" description="Persist the domain, then run provisioning through the panel's active Ubuntu stack.">
      <form className="space-y-4" onSubmit={handleFormSubmit}>
        <div className="grid gap-4">
          <label className="space-y-2 text-sm text-night">
            <span>Domain name</span>
            <Input
              value={payload.domainName}
              onChange={(event) => setPayload((current) => ({ ...current, domainName: event.target.value }))}
              placeholder="example.com"
              required
            />
          </label>

          <div className="rounded-2xl border border-black/10 bg-[#fbf7ef] px-4 py-3 text-sm leading-6 text-slate">
            This domain inherits the panel-wide web server and database stack chosen during panel installation.
          </div>

          <label className="space-y-2 text-sm text-night">
            <span>PHP version</span>
            <Input
              value={payload.phpVersion}
              onChange={(event) => setPayload((current) => ({ ...current, phpVersion: event.target.value }))}
              placeholder="8.2"
            />
          </label>

          <label className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-night">
            <input
              type="checkbox"
              checked={payload.sslEnabled}
              onChange={(event) => setPayload((current) => ({ ...current, sslEnabled: event.target.checked }))}
              className="h-4 w-4 rounded border-black/20"
            />
            Flag SSL for this domain
          </label>
        </div>

        {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Provisioning..." : "Create domain"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
