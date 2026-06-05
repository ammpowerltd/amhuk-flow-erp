import { useMemo, useState } from "react";
import {
  Download,
  FileBarChart,
  TrendingUp,
  PieChart,
  Calendar,
} from "lucide-react";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Field, Input, Select } from "../components/FormFields";
import { useApp } from "../store/AppContext";
import {
  downloadCsv,
  formatDateShort,
  inDateRange,
} from "../utils/helpers";

export function Reports() {
  const { returns, exchanges, pickups, refunds } = useApp();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reportType, setReportType] = useState<
    "all" | "returns" | "exchanges" | "pickups" | "refunds"
  >("all");

  const data = useMemo(() => {
    const r = returns.filter((x) => inDateRange(x.createdAt, from, to));
    const e = exchanges.filter((x) => inDateRange(x.createdAt, from, to));
    const p = pickups.filter((x) => inDateRange(x.createdAt, from, to));
    const rf = refunds.filter((x) => inDateRange(x.createdAt, from, to));
    return { returns: r, exchanges: e, pickups: p, refunds: rf };
  }, [returns, exchanges, pickups, refunds, from, to]);

  const summary = useMemo(() => {
    const totalReturns = data.returns.length;
    const totalExchanges = data.exchanges.length;
    const approved =
      data.returns.filter((x) => x.status === "Approved").length +
      data.exchanges.filter((x) => x.status === "Approved").length;
    const rejected =
      data.returns.filter((x) => x.status === "Rejected").length +
      data.exchanges.filter((x) => x.status === "Rejected").length;
    const completed =
      data.returns.filter((x) => x.status === "Completed").length +
      data.exchanges.filter((x) => x.status === "Completed").length;
    const refundCompleted = data.refunds.filter(
      (x) => x.status === "Completed",
    );
    const refundTotal = refundCompleted.reduce((a, r) => a + r.finalAmount, 0);
    const refundDeductions = refundCompleted.reduce(
      (a, r) => a + r.deduction,
      0,
    );
    const pickupCompleted = data.pickups.filter(
      (p) => p.status === "Completed" || p.status === "Picked Up",
    ).length;
    return {
      totalReturns,
      totalExchanges,
      approved,
      rejected,
      completed,
      refundTotal,
      refundDeductions,
      refundCount: refundCompleted.length,
      pickupCompleted,
    };
  }, [data]);

  // Top reasons
  const topReasons = useMemo(() => {
    const counts: Record<string, number> = {};
    [...data.returns, ...data.exchanges].forEach((r) => {
      counts[r.reason] = (counts[r.reason] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [data]);

  const reasonMax = Math.max(1, ...topReasons.map((r) => r[1]));

  // Status breakdown
  const statusBreak = useMemo(() => {
    const r = data.returns.reduce((acc, x) => {
      acc[x.status] = (acc[x.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const e = data.exchanges.reduce((acc, x) => {
      acc[x.status] = (acc[x.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return { r, e };
  }, [data]);

  const handleExport = () => {
    if (reportType === "returns") {
      downloadCsv(
        `report-returns-${Date.now()}.csv`,
        data.returns.map((r) => ({
          ID: r.id,
          Customer: r.customerName,
          Order: r.orderId,
          Product: r.productName,
          Reason: r.reason,
          Status: r.status,
          Date: formatDateShort(r.createdAt),
        })),
      );
    } else if (reportType === "exchanges") {
      downloadCsv(
        `report-exchanges-${Date.now()}.csv`,
        data.exchanges.map((r) => ({
          ID: r.id,
          Customer: r.customerName,
          Order: r.orderId,
          Product: r.productName,
          From: `${r.currentSize}/${r.currentColour}`,
          To: `${r.requestedSize}/${r.requestedColour}`,
          Reason: r.reason,
          Status: r.status,
          Date: formatDateShort(r.createdAt),
        })),
      );
    } else if (reportType === "pickups") {
      downloadCsv(
        `report-pickups-${Date.now()}.csv`,
        data.pickups.map((p) => ({
          ID: p.id,
          Request: p.requestId,
          Customer: p.customerName,
          Courier: p.courier,
          Tracking: p.trackingId,
          Status: p.status,
          Date: formatDateShort(p.createdAt),
        })),
      );
    } else if (reportType === "refunds") {
      downloadCsv(
        `report-refunds-${Date.now()}.csv`,
        data.refunds.map((r) => ({
          ID: r.id,
          Customer: r.customerName,
          Order: r.orderId,
          Amount: r.amount,
          Deduction: r.deduction,
          Final: r.finalAmount,
          Method: r.method,
          Status: r.status,
          Date: formatDateShort(r.createdAt),
        })),
      );
    } else {
      // Full summary
      const rows = [
        { Metric: "Total Returns", Value: summary.totalReturns },
        { Metric: "Total Exchanges", Value: summary.totalExchanges },
        { Metric: "Approved", Value: summary.approved },
        { Metric: "Rejected", Value: summary.rejected },
        { Metric: "Completed", Value: summary.completed },
        { Metric: "Refunds Issued", Value: summary.refundCount },
        { Metric: "Refund Total (₹)", Value: summary.refundTotal },
        { Metric: "Deductions Total (₹)", Value: summary.refundDeductions },
        { Metric: "Pickups Completed", Value: summary.pickupCompleted },
      ];
      downloadCsv(`report-summary-${Date.now()}.csv`, rows);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <Field label="Report Type" className="lg:w-56">
            <Select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as typeof reportType)}
            >
              <option value="all">Summary Report</option>
              <option value="returns">Returns Detail</option>
              <option value="exchanges">Exchanges Detail</option>
              <option value="pickups">Pickups Detail</option>
              <option value="refunds">Refunds Detail</option>
            </Select>
          </Field>
          <Field label="From Date" className="lg:w-44">
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </Field>
          <Field label="To Date" className="lg:w-44">
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </Field>
          <div className="flex flex-1 items-end justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setFrom("");
                setTo("");
              }}
              icon={<Calendar size={16} />}
            >
              All Time
            </Button>
            <Button
              variant="primary"
              onClick={handleExport}
              icon={<Download size={16} />}
            >
              Download CSV
            </Button>
          </div>
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Kpi
          label="Returns"
          value={summary.totalReturns}
          tone="rose"
          icon={<FileBarChart size={18} />}
        />
        <Kpi
          label="Exchanges"
          value={summary.totalExchanges}
          tone="indigo"
          icon={<FileBarChart size={18} />}
        />
        <Kpi
          label="Approved"
          value={summary.approved}
          tone="sky"
          icon={<TrendingUp size={18} />}
        />
        <Kpi
          label="Completed"
          value={summary.completed}
          tone="emerald"
          icon={<TrendingUp size={18} />}
        />
      </div>

      {/* Financial */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Total Refunded
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-700">
            ₹{summary.refundTotal.toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-emerald-700/70">
            {summary.refundCount} completed refunds
          </p>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Total Deductions
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-700">
            ₹{summary.refundDeductions.toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-amber-700/70">
            Across all completed refunds
          </p>
        </Card>
        <Card className="bg-gradient-to-br from-violet-50 to-white border-violet-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
            Pickups Completed
          </p>
          <p className="mt-1 text-3xl font-bold text-violet-700">
            {summary.pickupCompleted}
          </p>
          <p className="text-xs text-violet-700/70">
            Out of {data.pickups.length} scheduled
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Top reasons */}
        <Card>
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <PieChart size={18} /> Top Reasons
          </h3>
          {topReasons.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No data available
            </p>
          ) : (
            <div className="space-y-3">
              {topReasons.map(([reason, count]) => (
                <div key={reason}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-700">{reason}</span>
                    <span className="font-semibold text-slate-900">{count}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-slate-800 to-slate-600 transition-all"
                      style={{ width: `${(count / reasonMax) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Status breakdown */}
        <Card>
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <PieChart size={18} /> Status Breakdown
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-rose-700">
                Returns
              </p>
              {Object.keys(statusBreak.r).length === 0 ? (
                <p className="text-xs text-slate-500">No data</p>
              ) : (
                <ul className="space-y-1.5">
                  {Object.entries(statusBreak.r).map(([k, v]) => (
                    <li
                      key={k}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-slate-600">{k}</span>
                      <span className="font-semibold text-slate-900">{v}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-indigo-700">
                Exchanges
              </p>
              {Object.keys(statusBreak.e).length === 0 ? (
                <p className="text-xs text-slate-500">No data</p>
              ) : (
                <ul className="space-y-1.5">
                  {Object.entries(statusBreak.e).map(([k, v]) => (
                    <li
                      key={k}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-slate-600">{k}</span>
                      <span className="font-semibold text-slate-900">{v}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Quick export buttons */}
      <Card>
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          Quick Export
        </h3>
        <p className="mb-4 text-sm text-slate-500">
          Download detailed CSV reports for any module.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Returns", t: "returns" as const, tone: "rose" },
            { label: "Exchanges", t: "exchanges" as const, tone: "indigo" },
            { label: "Pickups", t: "pickups" as const, tone: "violet" },
            { label: "Refunds", t: "refunds" as const, tone: "emerald" },
          ].map((b) => (
            <button
              key={b.t}
              onClick={() => {
                setReportType(b.t);
                setTimeout(handleExport, 100);
              }}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <span>{b.label} CSV</span>
              <Download size={14} className="text-slate-400" />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Kpi({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: number;
  tone: "rose" | "indigo" | "sky" | "emerald";
  icon: React.ReactNode;
}) {
  const tones = {
    rose: "from-rose-500 to-rose-600",
    indigo: "from-indigo-500 to-indigo-600",
    sky: "from-sky-500 to-sky-600",
    emerald: "from-emerald-500 to-emerald-600",
  } as const;
  return (
    <Card>
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white ${tones[tone]}`}
        >
          {icon}
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
      </div>
    </Card>
  );
}
