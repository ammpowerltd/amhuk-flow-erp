import { useMemo, useState } from "react";
import {
  Search,
  Download,
  Eye,
  Pencil,
  Filter,
  Truck,
  Plus,
} from "lucide-react";
import { Card } from "../components/Card";
import { Badge, statusTone } from "../components/Badge";
import { Button } from "../components/Button";
import { Modal } from "../components/Modal";
import { Field, Input, Select, Textarea } from "../components/FormFields";
import { useApp } from "../store/AppContext";
import { nextPickupId } from "../store/storage";
import {
  downloadCsv,
  formatDate,
  formatDateShort,
  inDateRange,
} from "../utils/helpers";
import type { Pickup, PickupStatus } from "../types";

const STATUS_OPTIONS: PickupStatus[] = [
  "Pending",
  "Scheduled",
  "Picked Up",
  "Failed",
  "Completed",
];

const COURIERS = ["BlueDart", "Delhivery", "DTDC", "Ecom Express", "Shiprocket", "Other"];

export function PickupManagement() {
  const { pickups, returns, exchanges, addPickup, updatePickup } =
    useApp();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewing, setViewing] = useState<Pickup | null>(null);
  const [editing, setEditing] = useState<Pickup | null>(null);
  const [creating, setCreating] = useState(false);

  const eligibleRequests = useMemo(() => {
    const r = returns
      .filter((x) => x.status === "Approved" || x.status === "Pending")
      .map((x) => ({
        id: x.id,
        label: `${x.id} - ${x.customerName} (Return)`,
        customerName: x.customerName,
        mobile: x.mobile,
      }));
    const e = exchanges
      .filter((x) => x.status === "Approved" || x.status === "Pending")
      .map((x) => ({
        id: x.id,
        label: `${x.id} - ${x.customerName} (Exchange)`,
        customerName: x.customerName,
        mobile: x.mobile,
      }));
    return [...r, ...e];
  }, [returns, exchanges]);

  const filtered = useMemo(() => {
    return pickups.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!inDateRange(p.createdAt, from, to)) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        p.id.toLowerCase().includes(q) ||
        p.requestId.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.mobile.toLowerCase().includes(q) ||
        p.courier.toLowerCase().includes(q) ||
        p.trackingId.toLowerCase().includes(q)
      );
    });
  }, [pickups, search, statusFilter, from, to]);

  const handleExport = () => {
    const rows = filtered.map((p) => ({
      "Pickup ID": p.id,
      "Request ID": p.requestId,
      "Customer": p.customerName,
      "Mobile": p.mobile,
      "Address": p.address,
      "Pickup Date": p.pickupDate,
      "Courier": p.courier,
      "Tracking ID": p.trackingId,
      "Status": p.status,
      "Notes": p.notes,
      "Created": formatDateShort(p.createdAt),
    }));
    downloadCsv(`pickups-${Date.now()}.csv`, rows);
  };

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex-1">
            <Field label="Search">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by pickup, request, customer, courier..."
                  className="pl-9"
                />
              </div>
            </Field>
          </div>
          <Field label="Status" className="lg:w-44">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="From" className="lg:w-40">
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </Field>
          <Field label="To" className="lg:w-40">
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </Field>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setFrom("");
                setTo("");
              }}
              icon={<Filter size={16} />}
            >
              Clear
            </Button>
            <Button
              variant="outline"
              onClick={handleExport}
              icon={<Download size={16} />}
            >
              CSV
            </Button>
            <Button
              variant="primary"
              onClick={() => setCreating(true)}
              icon={<Plus size={16} />}
            >
              Create Pickup
            </Button>
          </div>
        </div>
      </Card>

      <Card padded={false}>
        <div className="border-b border-slate-200 px-5 py-3">
          <h3 className="text-base font-semibold text-slate-900">
            All Pickups
          </h3>
          <p className="text-xs text-slate-500">
            Showing {filtered.length} of {pickups.length} pickups
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Pickup ID</th>
                <th className="px-3 py-3">Request</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Pickup Date</th>
                <th className="px-3 py-3">Courier</th>
                <th className="px-3 py-3">Tracking</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <Truck size={20} />
                    </div>
                    <p className="mt-3 text-sm font-medium text-slate-700">
                      No pickups scheduled
                    </p>
                    <p className="text-xs text-slate-500">
                      Click "Create Pickup" to schedule one.
                    </p>
                  </td>
                </tr>
              )}
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-5 py-3 font-mono text-xs font-bold text-slate-900">
                    {p.id}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-700">
                    {p.requestId}
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-slate-900">
                      {p.customerName}
                    </div>
                    <div className="text-xs text-slate-500">{p.mobile}</div>
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-700">
                    {p.pickupDate || "—"}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-700">
                    {p.courier}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-600">
                    {p.trackingId || "—"}
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <IconBtn
                        title="View"
                        onClick={() => setViewing(p)}
                        tone="slate"
                      >
                        <Eye size={14} />
                      </IconBtn>
                      <IconBtn
                        title="Edit"
                        onClick={() => setEditing(p)}
                        tone="sky"
                      >
                        <Pencil size={14} />
                      </IconBtn>
                      {/* Delete functionality removed */}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {creating && (
        <CreateModal
          eligibleRequests={eligibleRequests}
          onClose={() => setCreating(false)}
          onSave={(p) => {
            addPickup(p);
            setCreating(false);
          }}
        />
      )}
      {viewing && <ViewModal pickup={viewing} onClose={() => setViewing(null)} />}
      {editing && (
        <EditModal
          pickup={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            updatePickup(editing.id, patch);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  title,
  tone,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  tone: "slate" | "sky" | "rose";
}) {
  const tones = {
    slate: "text-slate-600 hover:bg-slate-100",
    sky: "text-sky-600 hover:bg-sky-50",
    rose: "text-rose-600 hover:bg-rose-50",
  } as const;
  return (
    <button
      title={title}
      onClick={onClick}
      className={`rounded-md p-1.5 transition-colors ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

function CreateModal({
  eligibleRequests,
  onClose,
  onSave,
}: {
  eligibleRequests: { id: string; label: string; customerName: string; mobile: string }[];
  onClose: () => void;
  onSave: (p: Pickup) => void;
}) {
  const [requestId, setRequestId] = useState(eligibleRequests[0]?.id || "");
  const [customerName, setCustomerName] = useState(
    eligibleRequests[0]?.customerName || "",
  );
  const [mobile, setMobile] = useState(eligibleRequests[0]?.mobile || "");
  const [address, setAddress] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [courier, setCourier] = useState("BlueDart");
  const [trackingId, setTrackingId] = useState("");
  const [status, setStatus] = useState<PickupStatus>("Pending");
  const [notes, setNotes] = useState("");

  const handleRequestChange = (id: string) => {
    setRequestId(id);
    const found = eligibleRequests.find((x) => x.id === id);
    if (found) {
      setCustomerName(found.customerName);
      setMobile(found.mobile);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Create New Pickup"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              if (!customerName.trim() || !address.trim()) {
                alert("Customer name and address are required");
                return;
              }
              onSave({
                id: nextPickupId(),
                requestId,
                customerName,
                mobile,
                address,
                pickupDate,
                courier,
                trackingId,
                status,
                notes,
                createdAt: new Date().toISOString(),
              });
            }}
          >
            Save Pickup
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Linked Request" className="sm:col-span-2">
          <Select
            value={requestId}
            onChange={(e) => handleRequestChange(e.target.value)}
          >
            <option value="">— None —</option>
            {eligibleRequests.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Customer Name" required>
          <Input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </Field>
        <Field label="Mobile">
          <Input value={mobile} onChange={(e) => setMobile(e.target.value)} />
        </Field>
        <Field label="Pickup Address" required className="sm:col-span-2">
          <Textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Full address with PIN code"
          />
        </Field>
        <Field label="Pickup Date">
          <Input
            type="date"
            value={pickupDate}
            onChange={(e) => setPickupDate(e.target.value)}
          />
        </Field>
        <Field label="Status">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as PickupStatus)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Courier">
          <Select value={courier} onChange={(e) => setCourier(e.target.value)}>
            {COURIERS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tracking ID">
          <Input
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            placeholder="Optional"
          />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

function ViewModal({ pickup, onClose }: { pickup: Pickup; onClose: () => void }) {
  return (
    <Modal
      open
      onClose={onClose}
      title={`Pickup ${pickup.id}`}
      size="lg"
      footer={<Button onClick={onClose}>Close</Button>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Info label="Status">
          <Badge tone={statusTone(pickup.status)}>{pickup.status}</Badge>
        </Info>
        <Info label="Linked Request" mono>
          {pickup.requestId || "—"}
        </Info>
        <Info label="Customer">{pickup.customerName}</Info>
        <Info label="Mobile">{pickup.mobile}</Info>
        <Info label="Address" full>
          {pickup.address}
        </Info>
        <Info label="Pickup Date">{pickup.pickupDate || "—"}</Info>
        <Info label="Courier">{pickup.courier}</Info>
        <Info label="Tracking ID" mono>
          {pickup.trackingId || "—"}
        </Info>
        <Info label="Created">{formatDate(pickup.createdAt)}</Info>
        <Info label="Notes" full>
          {pickup.notes || "—"}
        </Info>
      </div>
    </Modal>
  );
}

function Info({
  label,
  children,
  mono,
  full,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p
        className={`mt-1 text-sm text-slate-900 ${
          mono ? "font-mono font-semibold" : ""
        }`}
      >
        {children}
      </p>
    </div>
  );
}

function EditModal({
  pickup,
  onClose,
  onSave,
}: {
  pickup: Pickup;
  onClose: () => void;
  onSave: (patch: Partial<Pickup>) => void;
}) {
  const [status, setStatus] = useState<PickupStatus>(pickup.status);
  const [pickupDate, setPickupDate] = useState(pickup.pickupDate);
  const [courier, setCourier] = useState(pickup.courier);
  const [trackingId, setTrackingId] = useState(pickup.trackingId);
  const [address, setAddress] = useState(pickup.address);
  const [notes, setNotes] = useState(pickup.notes);

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit ${pickup.id}`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() =>
              onSave({ status, pickupDate, courier, trackingId, address, notes })
            }
          >
            Save Changes
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Status">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as PickupStatus)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Pickup Date">
          <Input
            type="date"
            value={pickupDate}
            onChange={(e) => setPickupDate(e.target.value)}
          />
        </Field>
        <Field label="Courier">
          <Select value={courier} onChange={(e) => setCourier(e.target.value)}>
            {COURIERS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tracking ID">
          <Input
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
          />
        </Field>
        <Field label="Address" className="sm:col-span-2">
          <Textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}
