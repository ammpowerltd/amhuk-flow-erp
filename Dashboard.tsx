import { useMemo } from "react";
import {
  RotateCcw,
  Repeat,
  Clock,
  CheckCircle2,
  IndianRupee,
  PackageCheck,
  TruckIcon,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import { Card, ClickableStatCard } from "../components/Card";
import { Button } from "../components/Button";
import { useApp } from "../store/AppContext";
import type { PageKey } from "../App";

export function Dashboard({ navigate }: { navigate: (k: PageKey) => void }) {
  const { isDataLoaded, returns, exchanges, pickups, refunds } = useApp();

  const stats = useMemo(() => {
    const totalReturns = returns.length;
    const totalExchanges = exchanges.length;
    const pending =
      returns.filter((r) => r.status === "Pending").length +
      exchanges.filter((e) => e.status === "Pending").length;
    const approved =
      returns.filter((r) => r.status === "Approved").length +
      exchanges.filter((e) => e.status === "Approved").length;
    const refundCompleted = refunds.filter((r) => r.status === "Completed")
      .length;
    const exchangeCompleted = exchanges.filter((e) => e.status === "Completed")
      .length;
    const pickupPending = pickups.filter(
      (p) => p.status === "Pending" || p.status === "Scheduled",
    ).length;
    const totalRefundValue = refunds
      .filter((r) => r.status === "Completed")
      .reduce((acc, r) => acc + (r.finalAmount || 0), 0);

    return {
      totalReturns,
      totalExchanges,
      pending,
      approved,
      refundCompleted,
      exchangeCompleted,
      pickupPending,
      totalRefundValue,
    };
  }, [returns, exchanges, pickups, refunds]);

  const chartData = useMemo(() => {
    const days: { label: string; returns: number; exchanges: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(d.getDate() + 1);
      const r = returns.filter((x) => {
        const t = new Date(x.createdAt).getTime();
        return t >= d.getTime() && t < next.getTime();
      }).length;
      const e = exchanges.filter((x) => {
        const t = new Date(x.createdAt).getTime();
        return t >= d.getTime() && t < next.getTime();
      }).length;
      days.push({
        label: d.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        returns: r,
        exchanges: e,
      });
    }
    return days;
  }, [returns, exchanges]);

  const maxBar = Math.max(
    1,
    ...chartData.map((d) => Math.max(d.returns, d.exchanges)),
  );

  return (
    <div className="space-y-6">
      {/* Welcome strip */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 p-6 text-white shadow-sm">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              AMHUK / ASHTOM Brand Console
            </p>
            <h2 className="mt-1 text-2xl font-bold">Welcome back, Admin 👋</h2>
            <p className="mt-1 text-sm text-slate-300">
              You have{" "}
              <span className="font-semibold text-white">{isDataLoaded ? stats.pending : "..."}</span>{" "}
              pending requests waiting for review.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => window.open("#/customer-portal", "_blank")}
              icon={<ArrowUpRight size={16} />}
            >
              Open Return Portal
            </Button>
            <Button
              variant="outline"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20"
              onClick={() => navigate("returns")}
            >
              Manage Returns
            </Button>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ClickableStatCard
          label="Total Return Requests"
          value={isDataLoaded ? stats.totalReturns : "..."}
          icon={<RotateCcw size={20} />}
          tone="rose"
          hint="All time"
          onClick={() => navigate("returns")}
        />
        <ClickableStatCard
          label="Total Exchange Requests"
          value={isDataLoaded ? stats.totalExchanges : "..."}
          icon={<Repeat size={20} />}
          tone="indigo"
          hint="All time"
          onClick={() => navigate("exchanges")}
        />
        <ClickableStatCard
          label="Pending Requests"
          value={isDataLoaded ? stats.pending : "..."}
          icon={<Clock size={20} />}
          tone="amber"
          hint="Awaiting action"
          onClick={() => navigate("returns")}
        />
        <ClickableStatCard
          label="Approved Requests"
          value={isDataLoaded ? stats.approved : "..."}
          icon={<CheckCircle2 size={20} />}
          tone="sky"
          hint="Ready to process"
          onClick={() => navigate("returns")}
        />
        <ClickableStatCard
          label="Refund Completed"
          value={isDataLoaded ? stats.refundCompleted : "..."}
          icon={<IndianRupee size={20} />}
          tone="emerald"
          hint={isDataLoaded ? `₹${stats.totalRefundValue.toLocaleString("en-IN")} disbursed` : "..."}
          onClick={() => navigate("refunds")}
        />
        <ClickableStatCard
          label="Exchange Completed"
          value={isDataLoaded ? stats.exchangeCompleted : "..."}
          icon={<PackageCheck size={20} />}
          tone="emerald"
          onClick={() => navigate("exchanges")}
        />
        <ClickableStatCard
          label="Pickup Pending"
          value={isDataLoaded ? stats.pickupPending : "..."}
          icon={<TruckIcon size={20} />}
          tone="violet"
          onClick={() => navigate("pickups")}
        />
        <ClickableStatCard
          label="Success Rate"
          value={isDataLoaded ? `${
            stats.totalReturns + stats.totalExchanges > 0
              ? Math.round(
                  ((stats.refundCompleted + stats.exchangeCompleted) /
                    (stats.totalReturns + stats.totalExchanges)) *
                    100,
                )
              : 0
          }%` : "..."}
          icon={<TrendingUp size={20} />}
          tone="slate"
          onClick={() => navigate("reports")}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chart */}
        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Last 7 Days Activity
              </h3>
              <p className="text-xs text-slate-500">
                Daily return & exchange request volume
              </p>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Returns
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                Exchanges
              </span>
            </div>
          </div>
          <div className="flex h-56 items-end gap-3">
            {chartData.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex w-full flex-1 items-end justify-center gap-1">
                  <div
                    className="w-full max-w-6 rounded-t bg-gradient-to-t from-rose-500 to-rose-400 transition-all"
                    style={{
                      height: `${(d.returns / maxBar) * 100}%`,
                      minHeight: d.returns > 0 ? "4px" : "0",
                    }}
                    title={`Returns: ${d.returns}`}
                  />
                  <div
                    className="w-full max-w-6 rounded-t bg-gradient-to-t from-indigo-500 to-indigo-400 transition-all"
                    style={{
                      height: `${(d.exchanges / maxBar) * 100}%`,
                      minHeight: d.exchanges > 0 ? "4px" : "0",
                    }}
                    title={`Exchanges: ${d.exchanges}`}
                  />
                </div>
                <span className="text-[10px] font-medium text-slate-500">
                  {d.label}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick actions */}
        <Card>
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Quick Actions
          </h3>
          <div className="space-y-2">
            {[
              { k: "returns" as PageKey, label: "Review Returns", tone: "rose" },
              { k: "exchanges" as PageKey, label: "Review Exchanges", tone: "indigo" },
              { k: "pickups" as PageKey, label: "Schedule Pickup", tone: "violet" },
              { k: "refunds" as PageKey, label: "Process Refund", tone: "emerald" },
              { k: "reports" as PageKey, label: "Download Reports", tone: "slate" },
            ].map((b) => (
              <button
                key={b.k}
                onClick={() => navigate(b.k)}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <span>{b.label}</span>
                <ArrowUpRight size={16} className="text-slate-400" />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
