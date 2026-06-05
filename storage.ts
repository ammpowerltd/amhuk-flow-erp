import type {
  AppSettings,
  ExchangeRequest,
  Pickup,
  Refund,
  ReturnRequest,
} from "../types";

const KEYS = {
  returns: "amhuk:returns",
  exchanges: "amhuk:exchanges",
  pickups: "amhuk:pickups",
  refunds: "amhuk:refunds",
  settings: "amhuk:settings",
  counters: "amhuk:counters",
};

export const DEFAULT_SETTINGS: AppSettings = {
  storeName: "AMHUK / ASHTOM",
  storeEmail: "support@amhuk.com",
  storePhone: "+91 98765 43210",
  defaultDeduction: 200,
  returnWindowDays: 7,
  autoApprove: false,
  notifyEmail: true,
  notifySms: false,
  brandColor: "#0f172a",
  companyName: "AMHUK FASHION",
  companyLogo: "",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("Storage write failed", err);
  }
}

// Counters for ID generation
interface Counters {
  return: number;
  exchange: number;
  pickup: number;
  refund: number;
}

function getCounters(): Counters {
  return read<Counters>(KEYS.counters, {
    return: 1000,
    exchange: 1000,
    pickup: 1000,
    refund: 1000,
  });
}

function saveCounters(c: Counters) {
  write(KEYS.counters, c);
}

export function nextReturnId(): string {
  const c = getCounters();
  c.return += 1;
  saveCounters(c);
  return `R-${c.return}`;
}

export function nextExchangeId(): string {
  const c = getCounters();
  c.exchange += 1;
  saveCounters(c);
  return `E-${c.exchange}`;
}

export function nextPickupId(): string {
  const c = getCounters();
  c.pickup += 1;
  saveCounters(c);
  return `P-${c.pickup}`;
}

export function nextRefundId(): string {
  const c = getCounters();
  c.refund += 1;
  saveCounters(c);
  return `RF-${c.refund}`;
}

// Demo seed data
function seedDemo() {
  localStorage.setItem("amhuk:seeded", "1");
}

seedDemo();

// CRUD helpers
export const store = {
  getReturns: () => read<ReturnRequest[]>(KEYS.returns, []),
  setReturns: (v: ReturnRequest[]) => write(KEYS.returns, v),
  getExchanges: () => read<ExchangeRequest[]>(KEYS.exchanges, []),
  setExchanges: (v: ExchangeRequest[]) => write(KEYS.exchanges, v),
  getPickups: () => read<Pickup[]>(KEYS.pickups, []),
  setPickups: (v: Pickup[]) => write(KEYS.pickups, v),
  getRefunds: () => read<Refund[]>(KEYS.refunds, []),
  setRefunds: (v: Refund[]) => write(KEYS.refunds, v),
  getSettings: () => read<AppSettings>(KEYS.settings, DEFAULT_SETTINGS),
  setSettings: (v: AppSettings) => write(KEYS.settings, v),
  resetAll: () => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem("amhuk:seeded");
  },
};
