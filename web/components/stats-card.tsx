import type { LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type StatsCardProps = {
  icon: LucideIcon;
  label: string;
  value: number;
  description: string;
};

export function StatsCard({ icon: Icon, label, value, description }: StatsCardProps) {
  return (
    <Card className="border border-white/60">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium text-slate">{label}</CardTitle>
        <div className="rounded-2xl bg-night/5 p-2 text-night">
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-4xl font-semibold tracking-tight text-night">{value}</div>
        <p className="text-sm leading-6 text-slate">{description}</p>
      </CardContent>
    </Card>
  );
}

