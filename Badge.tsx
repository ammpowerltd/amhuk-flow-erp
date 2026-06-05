import { cn } from "../utils/cn";

type Tone =
  | "neutral"
  | "warning"
  | "success"
  | "danger"
  | "info"
  | "primary";

const tones: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-sky-50 text-sky-700 border-sky-200",
  primary: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function statusTone(
  status: string,
): Tone {
  const s = status.toLowerCase();
  if (s === "pending") return "warning";
  if (s === "approved" || s === "scheduled" || s === "initiated") return "info";
  if (s === "rejected" || s === "failed") return "danger";
  if (s === "completed" || s === "picked up") return "success";
  if (s === "in progress") return "primary";
  return "neutral";
}
