import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export function Card({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white shadow-sm",
        padded && "p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  tone = "slate",
  hint,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: "slate" | "amber" | "emerald" | "rose" | "sky" | "indigo" | "violet";
  hint?: string;
}) {
  const tones: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700",
    amber: "bg-amber-100 text-amber-700",
    emerald: "bg-emerald-100 text-emerald-700",
    rose: "bg-rose-100 text-rose-700",
    sky: "bg-sky-100 text-sky-700",
    indigo: "bg-indigo-100 text-indigo-700",
    violet: "bg-violet-100 text-violet-700",
  };
  return (
    <Card className="hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {label}
            </p>
            <p className="text-3xl font-bold tracking-tight text-slate-900">
              {value}
            </p>
            {hint && <p className="text-xs text-slate-500">{hint}</p>}
          </div>
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-xl",
              tones[tone],
            )}
          >
            {icon}
          </div>
        </div>
      </Card>
  );
}

export function ClickableStatCard({
  onClick,
  ...props
}: React.ComponentProps<typeof StatCard> & { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left transition-transform duration-200 hover:scale-[1.02] hover:shadow-md active:scale-[0.98]"
    >
      <StatCard {...props} />
    </button>
  );
}
