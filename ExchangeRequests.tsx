import { useState, useMemo } from "react";
import {
  Search,
  Download,
  Eye,
  Check,
  X,
  Pencil,
  Filter,
  Repeat,
  RotateCcw,
} from "lucide-react";
import { Card } from "../components/Card";
import { Badge, statusTone } from "../components/Badge";
import { Button } from "../components/Button";
import { Modal } from "../components/Modal";
import { Field, Input, Select, Textarea } from "../components/FormFields";
import { supabase } from "../lib/supabase";
import { useToast } from "../components/Toast";
import { useApp } from "../store/AppContext";
import {
  downloadCsv,
  formatDate,
  inDateRange,
} from "../utils/helpers";
import type { ExchangeRequest, RequestStatus } from "../types";

const STATUS_OPTIONS: RequestStatus[] = [
  "Pending",
  "Approved",
  "Rejected",
  "In Progress",
  "Completed",
];

export function ExchangeRequests() {
  const { exchanges, fetchData } = useApp();
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewing, setViewing] = useState<ExchangeRequest | null>(null);
  const [editing, setEditing] = useState<ExchangeRequest | null>(null);

  const handleRefresh = async () => {
    setLoading(true);
    await fetchData();
    setLoading(false);
    toast.success("Data refreshed");
  };

  const filtered = useMemo(() => {
    return [...exchanges]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((r) => {
        if (statusFilter !== "all" && r.status !== statusFilter) return false;
        if (!inDateRange(r.createdAt, from, to)) return false;
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          r.requestId.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          r.orderId.toLowerCase().includes(q) ||
          r.productName.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.mobile.toLowerCase().includes(q)
        );
      });
  }, [exchanges, search, statusFilter, from, to]);

  const handleExport = () => {
    const rows = filtered.map((r) => ({
      "Request ID": r.requestId,
      "Customer": r.customerName,
      "Order ID": r.orderId,
      "Mobile": r.mobile,
      "Email": r.email,
      "Product": r.productName,
      "Current Size": r.currentSize,
      "Requested Size": r.requestedSize,
      "Current Colour": r.currentColour,
      "Requested Colour": r.requestedColour,
      "Reason": r.reason,
      "Comments": r.comments,
      "Status": r.status,
      "Notes": r.notes,
      "Date": formatDate(r.createdAt),
    }));
    downloadCsv(`exchange-requests-${Date.now()}.csv`, rows);
  };

  const updateExchange = async (id: string, patch: any) => {
    const { error } = await supabase.from("exchange_requests").update(patch).eq("id", id);
    if (error) {
      toast.error(error.message, "Failed to update exchange");
    } else {
      toast.success("Exchange updated successfully");
      fetchData();
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setFrom("");
    setTo("");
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
                  placeholder="Search by ID, customer, order, product..."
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
              onClick={handleRefresh}
              disabled={loading}
              icon={<RotateCcw size={16} className={loading ? "animate-spin" : ""} />}
            >
              Refresh
            </Button>
            <Button
              variant="outline"
              onClick={clearFilters}
              icon={<Filter size={16} />}
            >
              Clear
            </Button>
            <Button
              variant="primary"
              onClick={handleExport}
              icon={<Download size={16} />}
            >
              Export CSV
            </Button>
          </div>
        </div>
      </Card>

      <Card padded={false}>
        <div className="border-b border-slate-200 px-5 py-3 flex justify-between items-center">
            <h3 className="text-base font-semibold text-slate-900">
                All Exchange Requests
            </h3>
            <p className="text-xs text-slate-500">
                Showing {filtered.length} requests
            </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Request ID</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Order</th>
                <th className="px-3 py-3">Product</th>
                <th className="px-3 py-3">From → To</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <Repeat size={20} />
                    </div>
                    <p className="mt-3 text-sm font-medium text-slate-700">
                      No exchange requests found
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                <tr
                  key={r.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-5 py-3 font-mono text-xs font-bold text-slate-900">
                    {r.requestId}
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-slate-900">
                      {r.customerName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {r.mobile || r.email}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-700">
                    {r.orderId}
                  </td>
                  <td className="px-3 py-3">
                    <div className="max-w-[200px] truncate font-medium text-slate-900">
                      {r.productName}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs">
                    <div className="text-slate-600">
                      <span className="font-semibold text-slate-900">
                        {r.currentSize}
                      </span>{" "}
                      / {r.currentColour}
                    </div>
                    <div className="text-slate-400">↓</div>
                    <div className="text-indigo-700">
                      <span className="font-semibold">{r.requestedSize}</span> /{" "}
                      {r.requestedColour}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-500">
                    {formatDate(r.createdAt)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <IconBtn
                        title="View"
                        onClick={() => setViewing(r)}
                        tone="slate"
                      >
                        <Eye size={14} />
                      </IconBtn>
                      <IconBtn
                        title="Edit"
                        onClick={() => setEditing(r)}
                        tone="sky"
                      >
                        <Pencil size={14} />
                      </IconBtn>
                      {r.status === "Pending" && (
                        <>
                          <IconBtn
                            title="Approve"
                            onClick={() =>
                              updateExchange(r.id, { status: "Approved" })
                            }
                            tone="emerald"
                          >
                            <Check size={14} />
                          </IconBtn>
                          <IconBtn
                            title="Reject"
                            onClick={() =>
                              updateExchange(r.id, { status: "Rejected" })
                            }
                            tone="rose"
                          >
                            <X size={14} />
                          </IconBtn>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </Card>
      {viewing && <ViewModal request={viewing} onClose={() => setViewing(null)} />}
      {editing && (
        <EditModal
          request={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            updateExchange(editing.id, patch);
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
  tone: "slate" | "sky" | "emerald" | "rose";
}) {
  const tones = {
    slate: "text-slate-600 hover:bg-slate-100",
    sky: "text-sky-600 hover:bg-sky-50",
    emerald: "text-emerald-600 hover:bg-emerald-50",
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

function ViewModal({
  request,
  onClose,
}: {
  request: ExchangeRequest;
  onClose: () => void;
}) {
  return (
    <Modal
      open
      onClose={onClose}
      title={`Exchange Request - ${request.requestId}`}
      size="lg"
      footer={<Button onClick={onClose}>Close</Button>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Info label="Request ID" mono>
          {request.requestId}
        </Info>
        <Info label="Status">
          <Badge tone={statusTone(request.status)}>{request.status}</Badge>
        </Info>
        <Info label="Submitted">{formatDate(request.createdAt)}</Info>
        <Info label="Customer Name">{request.customerName}</Info>
        <Info label="Order ID" mono>
          {request.orderId}
        </Info>
        <Info label="Mobile">{request.mobile || "—"}</Info>
        <Info label="Email">{request.email || "—"}</Info>
        <Info label="Product" full>
          {request.productName}
        </Info>
        <Info label="Current Size">{request.currentSize}</Info>
        <Info label="Requested Size">{request.requestedSize}</Info>
        <Info label="Current Colour">{request.currentColour}</Info>
        <Info label="Requested Colour">{request.requestedColour}</Info>
        <Info label="Reason" full>
          {request.reason}
        </Info>
        <Info label="Comments" full>
          {request.comments || "—"}
        </Info>
        <Info label="Admin Notes" full>
          {request.notes || "—"}
        </Info>
        {request.imageDataUrl && (
          <div className="sm:col-span-2">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Product Image
            </p>
            <img
              src={request.imageDataUrl}
              alt="Product"
              className="max-h-64 w-auto rounded-lg border border-slate-200"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

function EditModal({
  request,
  onClose,
  onSave,
}: {
  request: ExchangeRequest;
  onClose: () => void;
  onSave: (patch: Partial<ExchangeRequest>) => void;
}) {
  const [status, setStatus] = useState<RequestStatus>(request.status);
  const [notes, setNotes] = useState(request.notes);
  const [requestedSize, setRequestedSize] = useState(request.requestedSize);
  const [requestedColour, setRequestedColour] = useState(request.requestedColour);

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit ${request.requestId}`}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() =>
              onSave({ status, notes, requestedSize: requestedSize, requestedColour: requestedColour })
            }
          >
            Save Changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Status">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as RequestStatus)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Requested Size">
            <Input
              type="number"
              value={requestedSize}
              onChange={(e) => setRequestedSize(Number(e.target.value))}
            />
          </Field>
          <Field label="Requested Colour">
            <Input
              value={requestedColour}
              onChange={(e) => setRequestedColour(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Admin Notes" hint="Internal notes about this request">
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add internal notes..."
          />
        </Field>
      </div>
    </Modal>
  );
}
