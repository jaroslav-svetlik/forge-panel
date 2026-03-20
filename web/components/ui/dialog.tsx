import { X } from "lucide-react";
import { ReactNode } from "react";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
};

export function Dialog({ open, onClose, title, description, children }: DialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-night/45 px-4 py-8">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close dialog" />
      <div className="panel-surface-strong relative z-10 w-full max-w-xl rounded-[2rem] border border-white/80 p-6 shadow-panel">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-night">{title}</h2>
            {description ? <p className="text-sm leading-6 text-slate">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-black/10 bg-white/80 text-night transition hover:bg-white"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

