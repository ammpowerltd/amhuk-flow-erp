import { useState, useRef, useEffect } from "react";
import { Bell, Menu, Search, User, ChevronDown, LogOut, Settings, Lock } from "lucide-react";
import type { PageKey } from "../App";
import { ProfileModal, ChangePasswordModal } from "./UserModals";

const titles: Record<PageKey, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Overview of all returns, exchanges & refunds",
  },
  returns: {
    title: "Return Requests",
    subtitle: "Manage customer return requests",
  },
  exchanges: {
    title: "Exchange Requests",
    subtitle: "Manage size/colour exchange requests",
  },
  pickups: {
    title: "Pickup Management",
    subtitle: "Schedule and track product pickups",
  },
  refunds: {
    title: "Refund Management",
    subtitle: "Process and track customer refunds",
  },
  reports: {
    title: "Reports",
    subtitle: "Analytics and exportable reports",
  },
  settings: {
    title: "Settings",
    subtitle: "Configure store policies & preferences",
  },
  "customer-portal": {
    title: "Customer Return Portal",
    subtitle: "Submit a return or exchange request",
  },
  policy: {
    title: "Return & Refund Policy",
    subtitle: "Our policies and assistance",
  },
};

export function Topbar({
  page,
  onNavigate,
  onLogout,
  onOpenSidebar,
}: {
  page: PageKey;
  onNavigate: (p: PageKey) => void;
  onLogout: () => void;
  onOpenSidebar: () => void;
}) {
  const t = titles[page];
  const [isOpen, setIsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAction = (action: string) => {
    setIsOpen(false);
    if (action === "Profile") setShowProfile(true);
    else if (action === "Account Settings") onNavigate("settings");
    else if (action === "Change Password") setShowPassword(true);
    else if (action === "Logout") onLogout();
  };

  return (
    <>
      <ProfileModal open={showProfile} onClose={() => setShowProfile(false)} />
      <ChangePasswordModal open={showPassword} onClose={() => setShowPassword(false)} />
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur lg:px-8">
        <button
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="truncate text-lg font-semibold text-slate-900 sm:text-xl">
            {t.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {t.subtitle}
          </p>
        </div>
        <div className="hidden flex-1 max-w-sm md:block">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              placeholder="Search anywhere..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
        <button
          className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 hover:bg-slate-100 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white text-xs font-bold shadow-sm">
              AM
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-none text-slate-900">
                Admin User
              </p>
              <p className="text-[10px] leading-none text-slate-500 mt-0.5">
                AMHUK / ASHTOM
              </p>
            </div>
            <ChevronDown size={16} className="text-slate-500 ml-1" />
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-100 bg-white py-1 shadow-lg shadow-slate-100 z-50">
              {[
                { label: "Profile", icon: User },
                { label: "Account Settings", icon: Settings },
                { label: "Change Password", icon: Lock },
                { label: "Logout", icon: LogOut, className: "text-rose-600" },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleAction(item.label)}
                  className={`flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 ${item.className || ""}`}
                >
                  <item.icon size={16} />
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
