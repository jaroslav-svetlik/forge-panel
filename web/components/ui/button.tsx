import * as React from "react";

import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" && "bg-night text-ink hover:bg-night/90",
        variant === "secondary" && "bg-ember text-white hover:bg-ember/90",
        variant === "ghost" && "border border-black/10 bg-white/70 text-night hover:bg-white",
        className
      )}
      {...props}
    />
  );
}

