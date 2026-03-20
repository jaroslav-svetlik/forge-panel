import { Badge } from "@/components/ui/badge";
import type { Domain } from "@/lib/types";

type DomainTableProps = {
  domains: Domain[];
  loading: boolean;
};

export function DomainTable({ domains, loading }: DomainTableProps) {
  if (loading) {
    return <div className="rounded-2xl border border-dashed border-black/10 bg-white/50 px-4 py-10 text-sm text-slate">Loading domains...</div>;
  }

  if (domains.length === 0) {
    return <div className="rounded-2xl border border-dashed border-black/10 bg-white/50 px-4 py-10 text-sm text-slate">No domains created yet.</div>;
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-black/5 bg-white/70">
      <div className="min-w-[980px]">
        <div className="grid grid-cols-[2fr_1.4fr_1fr_1fr_0.8fr_0.9fr_1.1fr] gap-4 border-b border-black/5 px-5 py-4 text-xs uppercase tracking-[0.22em] text-slate">
          <span>Domain</span>
          <span>Root path</span>
          <span>Web</span>
          <span>DB</span>
          <span>PHP</span>
          <span>SSL</span>
          <span>Status</span>
        </div>

        <div className="divide-y divide-black/5">
          {domains.map((domain) => (
            <div key={domain.id} className="grid grid-cols-[2fr_1.4fr_1fr_1fr_0.8fr_0.9fr_1.1fr] gap-4 px-5 py-4 text-sm text-night">
              <div className="space-y-1">
                <div className="font-medium">{domain.domainName}</div>
                <div className="text-xs text-slate">
                  Created{" "}
                  {new Intl.DateTimeFormat("en", {
                    dateStyle: "medium",
                    timeStyle: "short"
                  }).format(new Date(domain.createdAt))}
                </div>
              </div>
              <div className="truncate text-slate">{domain.rootPath}</div>
              <div className="capitalize">{domain.webServer}</div>
              <div>{domain.databaseEngine === "mariadb" ? "MariaDB" : "MySQL"}</div>
              <div>{domain.phpVersion}</div>
              <div>{domain.sslEnabled ? "Enabled" : "Disabled"}</div>
              <div>
                <Badge tone={domain.status === "active" ? "success" : domain.status === "failed" ? "danger" : "warning"}>
                  {domain.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
