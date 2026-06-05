import { useState } from "react";
import {
  Save,
  Store,
  Bell,
  Palette,
  Trash2,
  CheckCircle2,
  Database,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Field, Input, Textarea } from "../components/FormFields";
import { useApp } from "../store/AppContext";
import { fileToDataUrl } from "../utils/helpers";
import { useToast } from "../components/Toast";

export function Settings() {
  const { settings, updateBranding, setSettings, returns, exchanges, pickups, refunds } =
    useApp();
  const [local, setLocal] = useState(settings);
  const [savedTick, setSavedTick] = useState(false);
  const toast = useToast();

  const handleSave = () => {
    setSettings(local);
    updateBranding({ companyName: local.companyName, companyLogo: local.companyLogo });
    setSavedTick(true);
    setTimeout(() => setSavedTick(false), 2000);
  };

  const onLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Logo must be under 5MB");
      return;
    }
    const url = await fileToDataUrl(file);
    setLocal(l => ({ ...l, companyLogo: url }));
  };

  const removeLogo = () => setLocal(l => ({ ...l, companyLogo: "" }));

  return (
    <div className="space-y-5">
      {/* Company Branding */}
      <Card>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white">
            <ImageIcon size={20} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Company Branding
            </h3>
            <p className="text-xs text-slate-500">
              Upload your company logo and update branding details
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Company Name">
            <Input
              value={local.companyName}
              onChange={(e) => setLocal({ ...local, companyName: e.target.value })}
            />
          </Field>
          <Field label="Company Logo">
            <div className="flex items-center gap-4">
              <label className="flex items-center justify-center h-10 px-4 rounded-lg border border-slate-300 bg-slate-50 cursor-pointer hover:bg-slate-100 text-sm">
                <Upload size={16} className="mr-2" /> Upload Logo
                <input type="file" accept="image/*" className="hidden" onChange={onLogoUpload} />
              </label>
              {local.companyLogo && (
                <button onClick={removeLogo} className="text-xs text-rose-600 hover:underline">Remove</button>
              )}
            </div>
          </Field>
          {local.companyLogo && (
            <div className="sm:col-span-2">
              <img src={local.companyLogo} alt="Logo Preview" className="h-16 w-auto border border-slate-200 rounded" />
            </div>
          )}
        </div>
      </Card>

      {/* Store Info */}
      <Card>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Store size={20} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Store Information
            </h3>
            <p className="text-xs text-slate-500">
              These details appear on customer-facing pages
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Store Name">
            <Input
              value={local.storeName}
              onChange={(e) => setLocal({ ...local, storeName: e.target.value })}
            />
          </Field>
          <Field label="Support Email">
            <Input
              type="email"
              value={local.storeEmail}
              onChange={(e) => setLocal({ ...local, storeEmail: e.target.value })}
            />
          </Field>
          <Field label="Support Phone">
            <Input
              value={local.storePhone}
              onChange={(e) => setLocal({ ...local, storePhone: e.target.value })}
            />
          </Field>
          <Field label="Brand Color">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={local.brandColor}
                onChange={(e) =>
                  setLocal({ ...local, brandColor: e.target.value })
                }
                className="h-10 w-12 rounded-lg border border-slate-300"
              />
              <Input
                value={local.brandColor}
                onChange={(e) =>
                  setLocal({ ...local, brandColor: e.target.value })
                }
              />
            </div>
          </Field>
        </div>
      </Card>

      {/* Policies */}
      <Card>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white">
            <Palette size={20} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Return & Refund Policy
            </h3>
            <p className="text-xs text-slate-500">
              Default values used in workflows
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Return Window (Days)"
            hint="Customers can request returns within this period"
          >
            <Input
              type="number"
              min={1}
              max={90}
              value={local.returnWindowDays}
              onChange={(e) =>
                setLocal({
                  ...local,
                  returnWindowDays: Number(e.target.value),
                })
              }
            />
          </Field>
          <Field
            label="Default Deduction (₹)"
            hint="Auto-applied on refund calculations"
          >
            <Input
              type="number"
              min={0}
              value={local.defaultDeduction}
              onChange={(e) =>
                setLocal({
                  ...local,
                  defaultDeduction: Number(e.target.value),
                })
              }
            />
          </Field>
          <div className="sm:col-span-2">
            <Toggle
              checked={local.autoApprove}
              onChange={(v) => setLocal({ ...local, autoApprove: v })}
              label="Auto-approve new requests"
              hint="When enabled, requests start with Approved status"
            />
          </div>
        </div>
      </Card>

      {/* Notifications */}
      <Card>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-white">
            <Bell size={20} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Notifications
            </h3>
            <p className="text-xs text-slate-500">
              How customers are notified of status changes
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <Toggle
            checked={local.notifyEmail}
            onChange={(v) => setLocal({ ...local, notifyEmail: v })}
            label="Email notifications"
            hint="Send status updates via email"
          />
          <Toggle
            checked={local.notifySms}
            onChange={(v) => setLocal({ ...local, notifySms: v })}
            label="SMS notifications"
            hint="Send status updates via SMS (requires SMS gateway)"
          />
        </div>
      </Card>

      {/* Connection placeholder */}
      <Card>
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <Database size={20} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Integrations
            </h3>
            <p className="text-xs text-slate-500">
              External services & data sources
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <IntegrationCard
            name="Shopify"
            status="Not Connected"
            description="Sync orders & customer data from your Shopify store."
          />
          <IntegrationCard
            name="Supabase"
            status="Local Mode"
            description="Currently using browser localStorage. Connect Supabase for cloud sync."
          />
          <IntegrationCard
            name="Razorpay"
            status="Not Connected"
            description="Process refunds directly through Razorpay."
          />
          <IntegrationCard
            name="WhatsApp Cloud API"
            status="Not Connected"
            description="Send pickup updates over WhatsApp."
          />
        </div>
        <p className="mt-3 text-xs text-slate-500">
          ℹ️ App is currently running in <b>local demo mode</b>. All data is
          saved in your browser. No external connection required.
        </p>
      </Card>

      {/* Data */}
      <Card>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500 text-white">
            <Trash2 size={20} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Data Management
            </h3>
            <p className="text-xs text-slate-500">
              Reset or inspect stored data
            </p>
          </div>
        </div>
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatPill label="Returns" value={returns.length} />
          <StatPill label="Exchanges" value={exchanges.length} />
          <StatPill label="Pickups" value={pickups.length} />
          <StatPill label="Refunds" value={refunds.length} />
        </div>
        <Field
          label="Custom message to customers (Display in portal)"
          hint="Optional - shown on success page"
        >
          <Textarea
            placeholder="Thank you for shopping with AMHUK..."
            value={""}
            onChange={() => {}}
          />
        </Field>
      </Card>

      {/* Sticky save bar */}
      <div className="sticky bottom-0 -mx-4 mt-6 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:-mx-8 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            {savedTick ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
                <CheckCircle2 size={16} /> Settings saved successfully
              </span>
            ) : (
              "Don't forget to save your changes."
            )}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setLocal(settings)}>
              Discard
            </Button>
            <Button variant="primary" onClick={handleSave} icon={<Save size={16} />}>
              Save Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50">
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-emerald-500" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </label>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center">
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function IntegrationCard({
  name,
  status,
  description,
}: {
  name: string;
  status: string;
  description: string;
}) {
  const tone =
    status === "Local Mode"
      ? "bg-emerald-100 text-emerald-700"
      : "bg-slate-100 text-slate-600";
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-900">{name}</p>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>
          {status}
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}
