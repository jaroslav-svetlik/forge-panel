"use client";

import {
  FolderCog,
  Globe,
  LayoutDashboard,
  LockKeyhole,
  ServerCog,
  Shield
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BrandMark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

const primaryNavigation = [
  {
    href: "/",
    label: "Tools",
    icon: LayoutDashboard
  },
  {
    href: "/domains",
    label: "Domains",
    icon: Globe
  }
];

const secondaryNavigation = [
  {
    label: "Files",
    icon: FolderCog
  },
  {
    label: "Security",
    icon: Shield
  },
  {
    label: "SSL / TLS",
    icon: LockKeyhole
  },
  {
    label: "Services",
    icon: ServerCog
  }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-[274px] shrink-0 flex-col justify-between overflow-hidden rounded-[2rem] bg-[linear-gradient(180deg,#20285d_0%,#1a214b_55%,#151b3e_100%)] text-ink shadow-panel lg:flex">
      <div className="space-y-8 px-5 py-6">
        <div className="space-y-5 border-b border-white/10 pb-6">
          <div className="forge-glow inline-flex rounded-[1.4rem] border border-white/10 bg-white/8 px-3 py-3 text-white">
            <BrandMark
              emblemClassName="border-white/25"
              compact
            />
          </div>

          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-4 text-sm leading-6 text-dune/90">
            Precision control plane for Ubuntu hosting. Fast daemon core, live telemetry and a forged operator surface.
          </div>
        </div>

        <nav className="space-y-2">
          {primaryNavigation.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                  active
                    ? "bg-white text-night shadow-sm"
                    : "text-white/78 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2">
          <div className="px-4 text-xs uppercase tracking-[0.26em] text-dune/70">Upcoming</div>
          {secondaryNavigation.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-white/72"
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/10 px-5 py-5 text-sm leading-6 text-dune/85">
        Phase 1 centers on auth, domains and the daemon system layer. The ForgePanel shell is ready for a denser
        hosting-grade module catalog.
      </div>
    </aside>
  );
}
