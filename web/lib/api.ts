import type { CreateDomainPayload, DashboardSummary, Domain, LoginPayload, LoginResponse } from "@/lib/types";

function getAPIBaseURL() {
  if (typeof process !== "undefined" && typeof process.env.NEXT_PUBLIC_API_BASE_URL === "string") {
    return process.env.NEXT_PUBLIC_API_BASE_URL;
  }

  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  return "";
}

export class APIError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "APIError";
    this.status = status;
    this.details = details;
  }
}

type ErrorPayload = {
  error?: string;
  details?: unknown;
};

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const API_BASE_URL = getAPIBaseURL();
  const headers = new Headers(init.headers);

  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers
  });

  const text = await response.text();
  let data: T | ErrorPayload | null = null;

  if (text) {
    try {
      data = JSON.parse(text) as T | ErrorPayload;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const payload = data as ErrorPayload | null;
    throw new APIError(payload?.error ?? "Request failed", response.status, payload?.details);
  }

  return data as T;
}

export function loginRequest(payload: LoginPayload) {
  return request<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function fetchDashboard(token: string) {
  return request<DashboardSummary>("/api/dashboard", {}, token);
}

export function fetchDomains(token: string) {
  return request<Domain[]>("/api/domains", {}, token);
}

export function createDomain(payload: CreateDomainPayload, token: string) {
  return request<Domain>(
    "/api/domains",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    token
  );
}
