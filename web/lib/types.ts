export type User = {
  id: number;
  email: string;
  role: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: User;
};

export type Domain = {
  id: number;
  domainName: string;
  rootPath: string;
  webServer: "nginx" | "apache";
  databaseEngine: "mysql" | "mariadb";
  phpVersion: string;
  sslEnabled: boolean;
  status: "pending" | "active" | "failed";
  createdAt: string;
  updatedAt: string;
};

export type CreateDomainPayload = {
  domainName: string;
  phpVersion: string;
  sslEnabled: boolean;
};

export type DomainPreview = {
  id: number;
  domainName: string;
  status: "pending" | "active" | "failed";
  createdAt: string;
};

export type UsageMetric = {
  usedBytes: number;
  totalBytes: number;
  usagePercent: number;
};

export type SystemStats = {
  available: boolean;
  cpuCores: number;
  cpuUsagePercent: number;
  memory: UsageMetric;
  disk: UsageMetric;
  message?: string;
  collectedAt: string;
};

export type DashboardSummary = {
  totalDomains: number;
  activeDomains: number;
  pendingDomains: number;
  failedDomains: number;
  systemMode: "mock" | "live";
  systemStats: SystemStats;
  recentDomains: DomainPreview[];
  generatedAt: string;
};
