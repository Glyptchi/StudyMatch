import { LoaderCircle } from "lucide-react";

export function LoadingState({ label = "Loading…", compact = false }: { label?: string; compact?: boolean }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={`flex items-center justify-center text-sm text-muted-foreground ${compact ? "min-h-11 gap-2 py-3" : "min-h-40 flex-1 flex-col gap-3 py-10"}`}>
      <LoaderCircle size={compact ? 18 : 28} aria-hidden="true" className="shrink-0 text-primary motion-safe:animate-spin" />
      <span>{label}</span>
    </div>
  );
}
