"use client";

import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Bell,
  ChevronDown,
  Cpu,
  Database,
  FileCode2,
  FolderCog,
  Globe,
  HardDrive,
  LockKeyhole,
  Mail,
  MemoryStick,
  Network,
  Search,
  ServerCog,
  Shield,
  TerminalSquare,
  UserCircle2
} from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { fetchDashboard } from "@/lib/api";
import { getStoredToken, getStoredUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import type { DashboardSummary, UsageMetric } from "@/lib/types";

type MetricPoint = {
  timestamp: string;
  value: number;
};

type MetricsHistory = {
  cpu: MetricPoint[];
  memory: MetricPoint[];
  disk: MetricPoint[];
};

type ModuleItem = {
  label: string;
  icon: LucideIcon;
  href?: string;
  description: string;
  status?: "live" | "soon";
};

type ModuleGroup = {
  title: string;
  icon: LucideIcon;
  items: ModuleItem[];
};

const HISTORY_LIMIT = 18;

const moduleGroups: ModuleGroup[] = [
  {
    title: "Websites",
    icon: Globe,
    items: [
      {
        label: "Domains",
        description: "Add and manage hosted domains",
        icon: Globe,
        href: "/domains",
        status: "live"
      },
      {
        label: "SSL / TLS",
        description: "Issue and renew certificates",
        icon: LockKeyhole,
        status: "soon"
      },
      {
        label: "PHP Manager",
        description: "Switch runtimes and handlers",
        icon: FileCode2,
        status: "soon"
      },
      {
        label: "DNS Zones",
        description: "Edit records and zone rules",
        icon: Network,
        status: "soon"
      }
    ]
  },
  {
    title: "Files",
    icon: FolderCog,
    items: [
      {
        label: "File Manager",
        description: "Browse site files and roots",
        icon: FolderCog,
        status: "soon"
      },
      {
        label: "Backups",
        description: "Create and restore snapshots",
        icon: HardDrive,
        status: "soon"
      },
      {
        label: "Logs",
        description: "Inspect runtime and access logs",
        icon: TerminalSquare,
        status: "soon"
      }
    ]
  },
  {
    title: "Databases",
    icon: Database,
    items: [
      {
        label: "Database Manager",
        description: "Provision and inspect databases",
        icon: Database,
        status: "soon"
      },
      {
        label: "Remote Access",
        description: "Client and whitelist controls",
        icon: ServerCog,
        status: "soon"
      }
    ]
  },
  {
    title: "Mail",
    icon: Mail,
    items: [
      {
        label: "Mail Accounts",
        description: "Create inboxes and aliases",
        icon: Mail,
        status: "soon"
      },
      {
        label: "Routing",
        description: "Inbound and outbound control",
        icon: Activity,
        status: "soon"
      }
    ]
  },
  {
    title: "Security",
    icon: Shield,
    items: [
      {
        label: "Firewall",
        description: "Panel and host security rules",
        icon: Shield,
        status: "soon"
      },
      {
        label: "Service Health",
        description: "Nginx and daemon health state",
        icon: ServerCog,
        status: "soon"
      }
    ]
  }
];

export default function DashboardPage() {
  const ready = useAuthGuard();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [history, setHistory] = useState<MetricsHistory>({ cpu: [], memory: [], disk: [] });
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const user = getStoredUser();

  useEffect(() => {
    if (!ready) {
      return;
    }

    const token = getStoredToken();
    if (!token) {
      return;
    }

    let cancelled = false;

    const loadSummary = async () => {
      try {
        const nextSummary = await fetchDashboard(token);
        if (!cancelled) {
          setSummary(nextSummary);
          setHistory((current) => appendMetricsHistory(current, nextSummary));
          setError(null);
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError instanceof Error ? fetchError.message : "Failed to load dashboard");
        }
      }
    };

    void loadSummary();
    const intervalId = window.setInterval(() => {
      void loadSummary();
    }, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [ready]);

  if (!ready) {
    return null;
  }

  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const filteredGroups = moduleGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!normalizedQuery) {
          return true;
        }

        return (
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.description.toLowerCase().includes(normalizedQuery) ||
          group.title.toLowerCase().includes(normalizedQuery)
        );
      })
    }))
    .filter((group) => group.items.length > 0);

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="flex flex-col gap-4 rounded-[1.75rem] border border-black/5 bg-white/70 px-5 py-5 md:px-6 md:py-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.28em] text-slate">Tools</div>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight text-night">Hosting tools</h1>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative min-w-[280px] flex-1 sm:min-w-[360px]">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search tools"
                  className="w-full rounded-2xl border border-black/10 bg-white/90 py-3 pl-11 pr-4 text-sm text-night outline-none transition focus:border-night/20 focus:ring-4 focus:ring-night/5"
                />
              </div>

              <div className="flex items-center gap-2 text-night">
                <button className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-black/10 bg-white/80">
                  <Bell className="h-4 w-4" />
                </button>
                <div className="inline-flex items-center gap-2 rounded-2xl border border-black/10 bg-white/80 px-3 py-2">
                  <UserCircle2 className="h-5 w-5" />
                  <span className="text-sm font-medium">{user?.email ?? "admin@localhost"}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="outline">{filteredGroups.reduce((total, group) => total + group.items.length, 0)} tools</Badge>
            <Badge variant="solid" tone={summary?.systemMode === "mock" ? "warning" : "success"}>
              {summary?.systemMode === "mock" ? "mock mode" : "live mode"}
            </Badge>
            <Badge variant="outline">Ubuntu-first daemon panel</Badge>
            <Badge variant="outline">Live stats every 5s</Badge>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          <ResourceCard
            title="CPU usage"
            icon={Cpu}
            percent={summary?.systemStats.cpuUsagePercent}
            history={history.cpu}
            primaryInfo={summary?.systemStats.cpuCores ? `${summary.systemStats.cpuCores} CPU cores` : "CPU core count unavailable"}
            secondaryInfo={
              summary?.systemStats.available
                ? `Updated ${new Intl.DateTimeFormat("en", {
                    timeStyle: "medium"
                  }).format(new Date(summary.systemStats.collectedAt))}`
                : summary?.systemStats.message ?? "Ubuntu metrics unavailable"
            }
          />
          <ResourceCard
            title="Memory usage"
            icon={MemoryStick}
            percent={summary?.systemStats.memory.usagePercent}
            history={history.memory}
            primaryInfo={formatMetricCapacity(summary?.systemStats.memory, "total RAM")}
            secondaryInfo={formatUsageMetric(summary?.systemStats.memory)}
          />
          <ResourceCard
            title="Disk usage"
            icon={HardDrive}
            percent={summary?.systemStats.disk.usagePercent}
            history={history.disk}
            primaryInfo={formatMetricCapacity(summary?.systemStats.disk, "total storage")}
            secondaryInfo={formatUsageMetric(summary?.systemStats.disk)}
          />
        </section>

        {error ? (
          <Card className="border border-red-200 bg-red-50/80">
            <CardContent className="py-6 text-sm text-red-700">{error}</CardContent>
          </Card>
        ) : null}

        <section className="grid gap-5 xl:grid-cols-[1.75fr_0.6fr]">
          <div className="space-y-5">
            {filteredGroups.length === 0 ? (
              <Card className="border border-white/70">
                <CardContent className="py-10 text-sm text-slate">
                  No tools match <span className="font-medium text-night">{query}</span>.
                </CardContent>
              </Card>
            ) : null}

            {filteredGroups.map((group) => (
              <Card key={group.title} className="overflow-hidden border border-white/70 bg-white/75">
                <CardHeader className="flex flex-row items-center justify-between border-b border-black/5 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-black/10 bg-night text-ink">
                      <group.icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-2xl font-semibold text-night">{group.title}</CardTitle>
                  </div>

                  <div className="inline-flex items-center gap-2 text-sm text-slate">
                    <span>{group.items.length} tools</span>
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </CardHeader>

                <CardContent className="pt-5">
                  <div className="grid gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
                    {group.items.map((item) => (
                      <ToolItem key={item.label} item={item} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="space-y-5">
            <InfoPanel
              title="General Information"
              rows={[
                { label: "Current User", value: user?.email ?? "admin@localhost" },
                {
                  label: "Primary Domain",
                  value: summary?.recentDomains[0]?.domainName ?? "No domain yet"
                },
                {
                  label: "SSL / TLS Status",
                  value: summary?.activeDomains ? "Ready for enablement" : "No active domain"
                },
                {
                  label: "System Mode",
                  value: summary?.systemMode === "mock" ? "Mock provisioning" : "Live provisioning"
                }
              ]}
            />

            <InfoPanel
              title="Statistics"
              rows={[
                { label: "Total Domains", value: String(summary?.totalDomains ?? 0) },
                { label: "Active Domains", value: String(summary?.activeDomains ?? 0) },
                { label: "Pending Domains", value: String(summary?.pendingDomains ?? 0) },
                { label: "Failed Domains", value: String(summary?.failedDomains ?? 0) }
              ]}
            />

            <Card className="border border-white/70">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-night">Recent domains</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {summary?.recentDomains?.length ? (
                  summary.recentDomains.map((domain) => (
                    <Link
                      key={domain.id}
                      href="/domains"
                      className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3 transition hover:border-black/10 hover:bg-white"
                    >
                      <div>
                        <div className="font-medium text-night">{domain.domainName}</div>
                        <div className="mt-1 text-xs text-slate">
                          {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(
                            new Date(domain.createdAt)
                          )}
                        </div>
                      </div>
                      <Badge tone={domain.status === "active" ? "success" : domain.status === "failed" ? "danger" : "warning"}>
                        {domain.status}
                      </Badge>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-black/10 bg-white/60 px-4 py-5 text-sm text-slate">
                    No recent domains yet.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function ToolItem({ item }: { item: ModuleItem }) {
  const content = (
    <div className="flex items-start gap-4 rounded-[1.4rem] border border-black/5 bg-white/80 px-4 py-4 transition hover:border-black/10 hover:bg-white hover:shadow-sm">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-black/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(245,239,232,0.9))] text-night">
        <item.icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <div className="truncate text-sm font-semibold text-night">{item.label}</div>
          <Badge variant="solid" tone={item.status === "live" ? "success" : "warning"}>
            {item.status === "live" ? "live" : "soon"}
          </Badge>
        </div>
        <p className="mt-2 text-sm leading-6 text-slate">{item.description}</p>
      </div>
    </div>
  );

  if (!item.href) {
    return <div>{content}</div>;
  }

  return <Link href={item.href}>{content}</Link>;
}

function InfoPanel({ title, rows }: { title: string; rows: Array<{ label: string; value: string }> }) {
  return (
    <Card className="border border-white/70 bg-white/78">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-night">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-0 rounded-b-[1.75rem]">
        {rows.map((row, index) => (
          <div
            key={`${title}-${row.label}`}
            className={cn(
              "flex flex-col gap-1 border-black/5 py-3",
              index !== rows.length - 1 && "border-b"
            )}
          >
            <div className="text-xs uppercase tracking-[0.18em] text-slate">{row.label}</div>
            <div className="text-sm font-medium text-night">{row.value}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function ResourceCard({
  title,
  icon: Icon,
  percent,
  history,
  primaryInfo,
  secondaryInfo
}: {
  title: string;
  icon: LucideIcon;
  percent?: number;
  history: MetricPoint[];
  primaryInfo: string;
  secondaryInfo: string;
}) {
  const numericPercent = typeof percent === "number" ? percent : null;
  const badgeTone = numericPercent === null ? "warning" : numericPercent >= 90 ? "danger" : numericPercent >= 75 ? "warning" : "success";
  const highWatermark = history.length ? Math.max(...history.map((point) => point.value)) : numericPercent;
  const latestTime = history.at(-1)?.timestamp;

  return (
    <Card className="overflow-hidden border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.86),rgba(247,242,235,0.78))]">
      <CardContent className="space-y-5 px-5 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.22em] text-slate">{title}</div>
            <div className="text-3xl font-semibold tracking-tight text-night">
              {numericPercent === null ? "Unavailable" : `${numericPercent.toFixed(1)}%`}
            </div>
            <div className="text-sm font-medium text-night/90">{primaryInfo}</div>
            <div className="text-sm leading-6 text-slate">{secondaryInfo}</div>
          </div>

          <div className="space-y-3 text-right">
            <div className="ml-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-black/10 bg-night text-ink shadow-[0_12px_24px_rgba(15,23,42,0.14)]">
              <Icon className="h-5 w-5" />
            </div>
            <Badge variant="solid" tone={badgeTone}>
              {numericPercent === null ? "waiting" : "live"}
            </Badge>
          </div>
        </div>

        <MetricGraph title={title} history={history} />

        <div className="grid grid-cols-3 gap-3 rounded-[1.25rem] border border-black/5 bg-white/70 px-4 py-3">
          <MetricMeta label="Current" value={numericPercent === null ? "Unavailable" : `${numericPercent.toFixed(1)}%`} />
          <MetricMeta label="Peak" value={typeof highWatermark === "number" ? `${highWatermark.toFixed(1)}%` : "Unavailable"} />
          <MetricMeta
            label="Last sample"
            value={
              latestTime
                ? new Intl.DateTimeFormat("en", { timeStyle: "short" }).format(new Date(latestTime))
                : "Waiting"
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}

function MetricGraph({ title, history }: { title: string; history: MetricPoint[] }) {
  if (history.length < 2) {
    return (
      <div className="flex h-28 items-center justify-center rounded-[1.4rem] border border-dashed border-black/10 bg-white/55 text-sm text-slate">
        Collecting live samples...
      </div>
    );
  }

  const width = 320;
  const height = 96;
  const padding = 8;
  const maxValue = Math.max(100, ...history.map((point) => point.value));
  const stepX = history.length > 1 ? (width - padding * 2) / (history.length - 1) : 0;

  const coordinates = history.map((point, index) => {
    const x = padding + index * stepX;
    const y = height - padding - (point.value / maxValue) * (height - padding * 2);
    return { x, y };
  });

  const linePath = coordinates.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const areaPath = `${linePath} L ${coordinates[coordinates.length - 1]?.x ?? width - padding} ${height - padding} L ${coordinates[0]?.x ?? padding} ${height - padding} Z`;
  const latestPoint = coordinates[coordinates.length - 1];
  const gradientId = `${toSlug(title)}-fill`;
  const strokeId = `${toSlug(title)}-stroke`;

  return (
    <div className="relative overflow-hidden rounded-[1.4rem] border border-black/6 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.92),rgba(242,236,228,0.78))] px-3 py-3">
      <div className="absolute inset-x-0 bottom-0 top-0 bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(212,180,126,0.08))]" />
      <div className="absolute inset-0 opacity-40">
        <div className="h-full w-full bg-[linear-gradient(to_right,rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.05)_1px,transparent_1px)] bg-[size:40px_32px]" />
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="relative h-28 w-full">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C28B42" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#C28B42" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={strokeId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C28B42" />
            <stop offset="100%" stopColor="#111827" />
          </linearGradient>
        </defs>

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={`url(#${strokeId})`}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {latestPoint ? (
          <>
            <circle cx={latestPoint.x} cy={latestPoint.y} r="6" fill="#f7f4ef" />
            <circle cx={latestPoint.x} cy={latestPoint.y} r="4" fill="#111827" />
          </>
        ) : null}
      </svg>
    </div>
  );
}

function MetricMeta({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <div className="text-[11px] uppercase tracking-[0.18em] text-slate">{label}</div>
      <div className="text-sm font-medium text-night">{value}</div>
    </div>
  );
}

function appendMetricsHistory(current: MetricsHistory, summary: DashboardSummary): MetricsHistory {
  if (!summary.systemStats.available) {
    return current;
  }

  const { collectedAt, cpuUsagePercent, memory, disk } = summary.systemStats;

  return {
    cpu: appendMetricPoint(current.cpu, collectedAt, cpuUsagePercent),
    memory: appendMetricPoint(current.memory, collectedAt, memory.usagePercent),
    disk: appendMetricPoint(current.disk, collectedAt, disk.usagePercent)
  };
}

function appendMetricPoint(points: MetricPoint[], timestamp: string, value: number) {
  if (!Number.isFinite(value)) {
    return points;
  }

  const nextPoint = { timestamp, value };
  const deduped = points.at(-1)?.timestamp === timestamp ? [...points.slice(0, -1), nextPoint] : [...points, nextPoint];
  return deduped.slice(-HISTORY_LIMIT);
}

function toSlug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function formatUsageMetric(metric?: UsageMetric) {
  if (!metric || !metric.totalBytes) {
    return "Usage data unavailable";
  }

  return `${formatBytes(metric.usedBytes)} used of ${formatBytes(metric.totalBytes)}`;
}

function formatMetricCapacity(metric: UsageMetric | undefined, label: string) {
  if (!metric || !metric.totalBytes) {
    return `${label} unavailable`;
  }

  return `${formatBytes(metric.totalBytes)} ${label}`;
}

function formatBytes(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  const amount = value / 1024 ** exponent;
  return `${amount.toFixed(amount >= 100 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}
