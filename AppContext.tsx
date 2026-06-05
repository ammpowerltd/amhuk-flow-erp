import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "../lib/supabase";
import type {
  AppSettings,
  ExchangeRequest,
  Pickup,
  Refund,
  ReturnRequest,
} from "../types";
import { DEFAULT_SETTINGS } from "./storage";

interface AppState {
  returns: ReturnRequest[];
  exchanges: ExchangeRequest[];
  pickups: Pickup[];
  refunds: Refund[];
  settings: AppSettings;
  isDataLoaded: boolean;
  fetchData: () => Promise<void>;
  updateBranding: (branding: { companyName: string; companyLogo: string }) => void;
  setSettings: (s: AppSettings) => void;
  addReturn: (r: ReturnRequest) => Promise<void>;
  updateReturn: (id: string, patch: Partial<ReturnRequest>) => Promise<void>;
  deleteReturn: (id: string) => Promise<void>;
  addExchange: (e: ExchangeRequest) => Promise<void>;
  updateExchange: (id: string, patch: Partial<ExchangeRequest>) => Promise<void>;
  deleteExchange: (id: string) => Promise<void>;
  addPickup: (p: Pickup) => Promise<void>;
  updatePickup: (id: string, patch: Partial<Pickup>) => Promise<void>;
  deletePickup: (id: string) => Promise<void>;
  addRefund: (r: Refund) => Promise<void>;
  updateRefund: (id: string, patch: Partial<Refund>) => Promise<void>;
  deleteRefund: (id: string) => Promise<void>;
  resetAll: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [returns, setReturns] = useState<ReturnRequest[]>(() => {
    try {
        const saved = localStorage.getItem("amhuk:return_requests_cache");
        return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [exchanges, setExchanges] = useState<ExchangeRequest[]>(() => {
    try {
        const saved = localStorage.getItem("amhuk:exchange_requests_cache");
        return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [pickups, setPickups] = useState<Pickup[]>(() => {
    try {
        const saved = localStorage.getItem("amhuk:pickup_requests_cache");
        return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [refunds, setRefunds] = useState<Refund[]>(() => {
    try {
        const saved = localStorage.getItem("amhuk:refund_requests_cache");
        return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  // Initialize loaded state as true if we have cached data
  const [isDataLoaded, setIsDataLoaded] = useState(() => {
      return (
          localStorage.getItem("amhuk:return_requests_cache") !== null ||
          localStorage.getItem("amhuk:exchange_requests_cache") !== null
      );
  });
  const [settings, setSettingsState] = useState<AppSettings>(() => {
    try {
        const saved = localStorage.getItem("amhuk:settings");
        return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch { return DEFAULT_SETTINGS; }
  });

  useEffect(() => {
    try {
        localStorage.setItem("amhuk:return_requests_cache", JSON.stringify(returns));
        localStorage.setItem("amhuk:exchange_requests_cache", JSON.stringify(exchanges));
        localStorage.setItem("amhuk:pickup_requests_cache", JSON.stringify(pickups));
        localStorage.setItem("amhuk:refund_requests_cache", JSON.stringify(refunds));
        localStorage.setItem("amhuk:settings", JSON.stringify(settings));
    } catch (e) {
        console.warn("Could not save data to localStorage (Quota likely exceeded)", e);
    }
  }, [returns, exchanges, pickups, refunds, settings]);

  const fetchData = useCallback(async () => {
    try {
      const [r, e, p, rf] = await Promise.all([
        supabase.from("return_requests").select("*"),
        supabase.from("exchange_requests").select("*"),
        supabase.from("pickup_requests").select("*"),
        supabase.from("refund_requests").select("*"),
      ]);

      if (r.error) throw r.error;
      if (e.error) throw e.error;
      if (p.error) throw p.error;
      if (rf.error) throw rf.error;

      setReturns(r.data.map((i: any) => ({
        id: i.id,
        requestId: i.request_id,
        customerName: i.customer_name,
        orderId: i.order_id,
        mobile: i.mobile_number,
        email: i.email,
        productName: i.product_name,
        size: i.size,
        colour: i.colour,
        reason: i.reason,
        comments: i.additional_comments,
        imageDataUrl: i.image_data_url,
        status: i.status,
        notes: i.notes,
        createdAt: i.created_at,
      })));
      setExchanges(e.data.map((i: any) => ({
        id: i.id,
        requestId: i.request_id,
        customerName: i.customer_name,
        orderId: i.order_id,
        mobile: i.mobile_number,
        email: i.email,
        productName: i.product_name,
        currentSize: i.current_size,
        requestedSize: i.requested_size,
        currentColour: i.current_colour,
        requestedColour: i.requested_colour,
        reason: i.reason,
        comments: i.additional_comments,
        imageDataUrl: i.image_data_url,
        status: i.status,
        notes: i.notes,
        createdAt: i.created_at,
      })));
      setPickups(p.data as Pickup[]);
      setRefunds(rf.data as Refund[]);
      setIsDataLoaded(true);
    } catch (err) {
      console.error("Supabase fetch error", err);
    }
  }, []);

  useEffect(() => {
    fetchData();

    // Set up real-time subscriptions
    const returnsSub = supabase
      .channel("public:return_requests")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "return_requests" },
        () => fetchData(),
      )
      .subscribe();

    const exchangesSub = supabase
      .channel("public:exchange_requests")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "exchange_requests" },
        () => fetchData(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(returnsSub);
      supabase.removeChannel(exchangesSub);
    };
  }, [fetchData]);

  const addReturn = async (r: ReturnRequest) => {
    const { imageDataUrl } = r;
    const { error, data } = await supabase.from("return_requests").insert({
      request_id: r.requestId,
      customer_name: r.customerName,
      order_id: r.orderId,
      mobile_number: r.mobile,
      email: r.email,
      product_name: r.productName,
      size: r.size.toString(),
      colour: r.colour,
      reason: r.reason,
      additional_comments: r.comments,
      image_data_url: imageDataUrl,
      status: r.status,
      notes: r.notes,
      created_at: r.createdAt,
    }).select().single();
    if (error) throw error;
    setReturns(prev => [data as any, ...prev]);
  };
  const updateReturn = async (id: string, patch: Partial<ReturnRequest>) => {
    await supabase.from("return_requests").update(patch).eq("id", id);
    setReturns(prev => prev.map(r => r.id === id ? {...r, ...patch} : r));
  };
  const deleteReturn = async (id: string) => {
    await supabase.from("return_requests").delete().eq("id", id);
    setReturns(prev => prev.filter(r => r.id !== id));
  };

  const addExchange = async (e: ExchangeRequest) => {
    const { imageDataUrl } = e;
    const { error, data } = await supabase.from("exchange_requests").insert({
      request_id: e.requestId,
      customer_name: e.customerName,
      order_id: e.orderId,
      mobile_number: e.mobile,
      email: e.email,
      product_name: e.productName,
      current_size: e.currentSize,
      requested_size: e.requestedSize,
      current_colour: e.currentColour,
      requested_colour: e.requestedColour,
      reason: e.reason,
      additional_comments: e.comments,
      image_data_url: imageDataUrl,
      status: e.status,
      notes: e.notes,
      created_at: e.createdAt,
    }).select().single();
    if (error) throw error;
    setExchanges(prev => [data as any, ...prev]);
  };
  const updateExchange = async (id: string, patch: Partial<ExchangeRequest>) => {
    await supabase.from("exchange_requests").update(patch).eq("id", id);
    setExchanges(prev => prev.map(e => e.id === id ? {...e, ...patch} : e));
  };
  const deleteExchange = async (id: string) => {
    await supabase.from("exchange_requests").delete().eq("id", id);
    setExchanges(prev => prev.filter(e => e.id !== id));
  };

  const addPickup = async (pk: Pickup) => {
    await supabase.from("pickup_requests").insert(pk);
    await fetchData();
  };
  const updatePickup = async (id: string, patch: Partial<Pickup>) => {
    await supabase.from("pickup_requests").update(patch).eq("id", id);
    await fetchData();
  };
  const deletePickup = async (id: string) => {
    await supabase.from("pickup_requests").delete().eq("id", id);
    await fetchData();
  };

  const addRefund = async (r: Refund) => {
    await supabase.from("refund_requests").insert(r);
    await fetchData();
  };
  const updateRefund = async (id: string, patch: Partial<Refund>) => {
    await supabase.from("refund_requests").update(patch).eq("id", id);
    await fetchData();
  };
  const deleteRefund = async (id: string) => {
    await supabase.from("refund_requests").delete().eq("id", id);
    await fetchData();
  };

  const setSettings = useCallback((s: AppSettings) => setSettingsState(s), []);
  const updateBranding = useCallback((branding: { companyName: string; companyLogo: string }) => {
      setSettingsState(s => {
          const newState = { ...s, ...branding };
          return newState;
      });
  }, []);

  const resetAll = useCallback(() => {
    window.location.reload();
  }, []);

  const value = useMemo<AppState>(
    () => ({
      returns,
      exchanges,
      pickups,
      refunds,
      settings,
      isDataLoaded,
      fetchData,
      updateBranding,
      addReturn,
      updateReturn,
      deleteReturn,
      addExchange,
      updateExchange,
      deleteExchange,
      addPickup,
      updatePickup,
      deletePickup,
      addRefund,
      updateRefund,
      deleteRefund,
      setSettings,
      resetAll,
    }),
    [
      returns,
      exchanges,
      pickups,
      refunds,
      settings,
      isDataLoaded,
      fetchData,
      updateBranding,
      addReturn,
      updateReturn,
      deleteReturn,
      addExchange,
      updateExchange,
      deleteExchange,
      addPickup,
      updatePickup,
      deletePickup,
      addRefund,
      updateRefund,
      deleteRefund,
      setSettings,
      resetAll,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be inside AppProvider");
  return v;
}
