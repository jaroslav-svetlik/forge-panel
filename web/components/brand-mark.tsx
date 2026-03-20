"use client";

import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  emblemClassName?: string;
  showWordmark?: boolean;
  compact?: boolean;
};

export function BrandMark({
  className,
  emblemClassName,
  showWordmark = true,
  compact = false
}: BrandMarkProps) {
  return (
    <div className={cn("inline-flex items-center gap-3", compact && "gap-2.5", className)}>
      <div
        className={cn(
          "relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-[linear-gradient(180deg,#fbfaf7_0%,#ead7bc_54%,#c98a42_100%)] text-[#111827] shadow-[0_16px_32px_rgba(17,24,39,0.24)]",
          compact && "h-10 w-10 rounded-[1.1rem]",
          emblemClassName
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.9),transparent_52%)]" />
        <svg
          viewBox="0 0 64 64"
          aria-hidden="true"
          className={cn("relative z-10 h-7 w-7", compact && "h-6 w-6")}
          fill="none"
        >
          <path
            d="M17 14h30v8H27v8h16v8H27v12h-10V14Z"
            fill="currentColor"
          />
          <path
            d="M41 14h6l-4 10h-6l4-10Z"
            fill="#F7F4EF"
            fillOpacity="0.92"
          />
          <path
            d="M41 30h6l-4 10h-6l4-10Z"
            fill="#F7F4EF"
            fillOpacity="0.92"
          />
        </svg>
      </div>

      {showWordmark ? (
        <div className="space-y-0.5">
          <div
            className={cn(
              "text-[1.05rem] font-semibold tracking-[-0.03em] text-current",
              compact && "text-[0.98rem]"
            )}
          >
            ForgePanel
          </div>
          <div className="text-[11px] uppercase tracking-[0.26em] text-current/60">Control Plane</div>
        </div>
      ) : null}
    </div>
  );
}
