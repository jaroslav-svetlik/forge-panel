import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  variant?: "solid" | "outline";
  tone?: "neutral" | "success" | "warning" | "danger";
};

export function Badge({ children, variant = "solid", tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize tracking-[0.08em]",
        variant === "outline" && "border border-black/10 bg-white/60 text-night",
        variant === "solid" && tone === "neutral" && "bg-night text-ink",
        variant === "solid" && tone === "success" && "bg-emerald-100 text-emerald-700",
        variant === "solid" && tone === "warning" && "bg-amber-100 text-amber-700",
        variant === "solid" && tone === "danger" && "bg-red-100 text-red-700"
      )}
    >
      {children}
    </span>
  );
}
