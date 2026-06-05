import { useEffect, useState } from "react";
import { AppProvider, useApp } from "./store/AppContext";
import { ToastProvider } from "./components/Toast";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { Dashboard } from "./pages/Dashboard";
import { ReturnPortal } from "./pages/ReturnPortal";
import { ReturnRequests } from "./pages/ReturnRequests";
import { ExchangeRequests } from "./pages/ExchangeRequests";
import { PickupManagement } from "./pages/PickupManagement";
import { RefundManagement } from "./pages/RefundManagement";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";
import { PolicyPage } from "./pages/PolicyPage";
import { LoginPage } from "./pages/LoginPage";
import { supabase } from "./lib/supabase";

export type PageKey =
  | "dashboard"
  | "returns"
  | "exchanges"
  | "pickups"
  | "refunds"
  | "reports"
  | "settings"
  | "customer-portal"
  | "policy";

const VALID_PAGES: PageKey[] = [
  "dashboard",
  "returns",
  "exchanges",
  "pickups",
  "refunds",
  "reports",
  "settings",
  "customer-portal",
  "policy",
];

function getInitialPage(): PageKey {
  if (typeof window === "undefined") return "dashboard";
  const hash = window.location.hash.replace("#/", "");
  if (VALID_PAGES.includes(hash as PageKey)) return hash as PageKey;
  return "dashboard";
}

function Shell({ onLogout }: { onLogout: () => void }) {
  const [page, setPage] = useState<PageKey>(() => getInitialPage());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { returns, exchanges, pickups, refunds } = useApp();

  useEffect(() => {
    window.location.hash = `/${page}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const navigate = (p: PageKey) => setPage(p);

  const pendingReturns = returns.filter((r) => r.status === "Pending").length;
  const pendingExchanges = exchanges.filter((e) => e.status === "Pending")
    .length;
  const pendingPickups = pickups.filter(
    (p) => p.status === "Pending" || p.status === "Scheduled",
  ).length;
  const pendingRefunds = refunds.filter(
    (r) => r.status === "Pending" || r.status === "Initiated",
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">
        <Sidebar
          current={page}
          onNavigate={navigate}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          counts={{
            returns: pendingReturns,
            exchanges: pendingExchanges,
            pickups: pendingPickups,
            refunds: pendingRefunds,
          }}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar page={page} onNavigate={navigate} onLogout={onLogout} onOpenSidebar={() => setSidebarOpen(true)} />
          <main className="flex-1 px-4 py-5 lg:px-8 lg:py-6">
            {page === "dashboard" && <Dashboard navigate={navigate} />}
            {page === "returns" && <ReturnRequests />}
            {page === "exchanges" && <ExchangeRequests />}
            {page === "pickups" && <PickupManagement />}
            {page === "refunds" && <RefundManagement />}
            {page === "reports" && <Reports />}
            {page === "settings" && <Settings />}
            {page === "policy" && <PolicyPage />}
          </main>
          <footer className="border-t border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500 lg:px-8">
            © {new Date().getFullYear()} AMHUK / ASHTOM Brand · Easy Return &
            Exchange · Running in local demo mode
          </footer>
        </div>
      </div>
    </div>
  );
}

import { useToast } from "./components/Toast";

function AppContent() {
  const [page] = useState<PageKey>(() => getInitialPage());
  const [session, setSession] = useState<any>(null);
  const toast = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    toast.success("Logged out successfully");
  };

  if (page === "customer-portal") {
    return (
      <div className="min-h-screen bg-slate-50 p-4 lg:p-8">
        <ReturnPortal />
      </div>
    );
  }

  if (!session) {
    return <LoginPage onLogin={() => {}} />;
  }
  
  return <Shell onLogout={handleLogout} />;
}

import { ErrorBoundary } from "./components/ErrorBoundary";

export default function App() {
  return (
    <ErrorBoundary>
        <ToastProvider>
          <AppProvider>
            <AppContent />
          </AppProvider>
        </ToastProvider>
    </ErrorBoundary>
  );
}
