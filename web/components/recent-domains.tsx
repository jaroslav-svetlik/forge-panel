import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DomainPreview } from "@/lib/types";

export function RecentDomains({ domains }: { domains: DomainPreview[] }) {
  return (
    <Card className="border border-white/60">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold text-night">Recent domains</CardTitle>
        <Badge variant="outline">{domains.length} shown</Badge>
      </CardHeader>
      <CardContent>
        {domains.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/10 bg-white/50 px-4 py-8 text-sm text-slate">
            No domains yet. Create the first domain from the domains workspace to exercise the provisioning flow.
          </div>
        ) : (
          <div className="space-y-3">
            {domains.map((domain) => (
              <div
                key={domain.id}
                className="flex flex-col gap-3 rounded-2xl border border-black/5 bg-white/70 px-4 py-4 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <div className="font-medium text-night">{domain.domainName}</div>
                  <div className="mt-1 text-sm text-slate">
                    Added {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(domain.createdAt))}
                  </div>
                </div>
                <Badge tone={domain.status === "active" ? "success" : domain.status === "failed" ? "danger" : "warning"}>
                  {domain.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

