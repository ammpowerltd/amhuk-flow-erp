import {
  LayoutDashboard,
  RotateCcw,
  Repeat,
  Truck,
  IndianRupee,
  FileBarChart,
  Settings as SettingsIcon,
} from "lucide-react";
import { cn } from "../utils/cn";
import type { PageKey } from "../App";

interface NavItem {
  key: PageKey;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  group: "admin" | "customer";
}

const items: NavItem[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, group: "admin" },
  { key: "returns", label: "Return Requests", icon: RotateCcw, group: "admin" },
  { key: "exchanges", label: "Exchange Requests", icon: Repeat, group: "admin" },
  { key: "pickups", label: "Pickup Management", icon: Truck, group: "admin" },
  { key: "refunds", label: "Refund Management", icon: IndianRupee, group: "admin" },
  { key: "reports", label: "Reports", icon: FileBarChart, group: "admin" },
  { key: "settings", label: "Settings", icon: SettingsIcon, group: "admin" },
];

export function Sidebar({
  current,
  onNavigate,
  open,
  onClose,
  counts,
}: {
  current: PageKey;
  onNavigate: (k: PageKey) => void;
  open: boolean;
  onClose: () => void;
  counts: { returns: number; exchanges: number; pickups: number; refunds: number };
}) {
  const admin = items.filter((i) => i.group === "admin");
  const customer = items.filter((i) => i.group === "customer");

  const itemCount = (k: PageKey) => {
    if (k === "returns") return counts.returns;
    if (k === "exchanges") return counts.exchanges;
    if (k === "pickups") return counts.pickups;
    if (k === "refunds") return counts.refunds;
    return null;
  };

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 lg:static lg:inset-auto",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 text-white shadow-md">
            <span className="text-sm font-bold tracking-tight">AM</span>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-slate-900">AMHUK</p>
            <p className="text-xs text-slate-500">Easy Return & Exchange</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          <div className="mb-5">
            <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Admin Panel
            </p>
            <ul className="space-y-1">
              {admin.map((it) => {
                const active = current === it.key;
                const Icon = it.icon;
                const c = itemCount(it.key);
                return (
                  <li key={it.key}>
                    <button
                      onClick={() => {
                        onNavigate(it.key);
                        onClose();
                      }}
                      className={cn(
                        "group flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-slate-900 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={18} />
                        {it.label}
                      </span>
                      {c != null && c > 0 && (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-xs font-semibold",
                            active
                              ? "bg-white/20 text-white"
                              : "bg-slate-200 text-slate-700",
                          )}
                        >
                          {c}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Customer
            </p>
            <ul className="space-y-1">
              {customer.map((it) => {
                const active = current === it.key;
                const Icon = it.icon;
                return (
                  <li key={it.key}>
                    <button
                      onClick={() => {
                        onNavigate(it.key);
                        onClose();
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-amber-500 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                      )}
                    >
                      <Icon size={18} />
                      {it.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 p-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              ASHTOM Brand
            </p>
            <p className="mt-1 text-sm font-medium">Need help?</p>
            <p className="mt-0.5 text-xs text-slate-300">
              Contact support@amhuk.com
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
