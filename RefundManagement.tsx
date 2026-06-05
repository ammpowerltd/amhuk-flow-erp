import { useMemo, useState } from "react";
import {
  Search,
  Download,
  Eye,
  Pencil,
  Filter,
  IndianRupee,
  Plus,
} from "lucide-react";
import { Card } from "../components/Card";
import { Badge, statusTone } from "../components/Badge";
import { Button } from "../components/Button";
import { Modal } from "../components/Modal";
import { Field, Input, Select, Textarea } from "../components/FormFields";
import { useApp } from "../store/AppContext";
import { nextRefundId } from "../store/storage";
import {
  downloadCsv,
  formatDate,
  formatDateShort,
  inDateRange,
} from "../utils/helpers";
import type { Refund, RefundStatus } from "../types";

const STATUS_OPTIONS: RefundStatus[] = ["Pending", "Initiated", "Completed"];
const METHODS = ["UPI", "Bank Transfer", "Original Payment", "Store Credit", "Wallet"];

export function RefundManagement() {
  const { refunds, returns, settings, addRefund, updateRefund } =
    useApp();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewing, setViewing] = useState<Refund | null>(null);
  const [editing, setEditing] = useState<Refund | null>(null);
  const [creating, setCreating] = useState(false);

  const eligibleReturns = useMemo(() => {
    return returns
      .filter((r) => r.status === "Approved" || r.status === "Completed")
      .map((r) => ({
        id: r.id,
        label: `${r.id} - ${r.customerName}`,
        customerName: r.customerName,
        orderId: r.orderId,
      }));
  }, [returns]);

  const filtered = useMemo(() => {
    return refunds.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!inDateRange(r.createdAt, from, to)) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        r.id.toLowerCase().includes(q) ||
        r.requestId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        r.transactionId.toLowerCase().includes(q)
      );
    });
  }, [refunds, search, statusFilter, from, to]);

  const totals = useMemo(() => {
    const completed = refunds.filter((r) => r.status === "Completed");
    const sum = completed.reduce((a, r) => a + r.finalAmount, 0);
    const pendingAmt = refunds
      .filter((r) => r.status !== "Completed")
      .reduce((a, r) => a + r.finalAmount, 0);
    return { sum, count: completed.length, pendingAmt };
  }, [refunds]);

  const handleExport = () => {
    const rows = filtered.map((r) => ({
      "Refund ID": r.id,
      "Request ID": r.requestId,
      "Customer": r.customerName,
      "Order ID": r.orderId,
      "Amount": r.amount,
      "Deduction": r.deduction,
      "Final Amount": r.finalAmount,
      "Method": r.method,
      "Transaction ID": r.transactionId,
      "Status": r.status,
      "Notes": r.notes,
      "Created": formatDateShort(r.createdAt),
    }));
    downloadCsv(`refunds-${Date.now()}.csv`, rows);
  };

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Refunded
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">
            ₹{totals.sum.toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-slate-500">{totals.count} completed refunds</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pending Amount
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-600">
            ₹{totals.pendingAmt.toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-slate-500">
            {refunds.filter((r) => r.status !== "Completed").length} pending
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Default Deduction
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            ₹{settings.defaultDeduction}
          </p>
          <p className="text-xs text-slate-500">
            Configure in Settings
          </p>
        </Card>
      </div>

      {/* Filters */}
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
                  placeholder="Search by refund, customer, transaction..."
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
              variant="success"
              onClick={() => setCreating(true)}
              icon={<Plus size={16} />}
            >
              Create Refund
            </Button>
          </div>
        </div>
      </Card>

      <Card padded={false}>
        <div className="border-b border-slate-200 px-5 py-3">
          <h3 className="text-base font-semibold text-slate-900">All Refunds</h3>
          <p className="text-xs text-slate-500">
            Showing {filtered.length} of {refunds.length} refunds
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Refund ID</th>
                <th className="px-3 py-3">Request</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3 text-right">Amount</th>
                <th className="px-3 py-3 text-right">Deduction</th>
                <th className="px-3 py-3 text-right">Final</th>
                <th className="px-3 py-3">Method</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <IndianRupee size={20} />
                    </div>
                    <p className="mt-3 text-sm font-medium text-slate-700">
                      No refunds yet
                    </p>
                    <p className="text-xs text-slate-500">
                      Click "Create Refund" to start one.
                    </p>
                  </td>
                </tr>
              )}
              {filtered.map((r) => (
                <tr
                  key={r.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-5 py-3 font-mono text-xs font-bold text-slate-900">
                    {r.id}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-700">
                    {r.requestId}
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-slate-900">
                      {r.customerName}
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                      {r.orderId}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-xs text-slate-700">
                    ₹{r.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-xs text-rose-600">
                    -₹{r.deduction.toLocaleString("en-IN")}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-sm font-bold text-emerald-700">
                    ₹{r.finalAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-700">{r.method}</td>
                  <td className="px-3 py-3">
                    <Badge tone={statusTone(r.status)}>{r.status}</Badge>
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
        <CreateRefundModal
          eligibleReturns={eligibleReturns}
          defaultDeduction={settings.defaultDeduction}
          onClose={() => setCreating(false)}
          onSave={(p) => {
            addRefund(p);
            setCreating(false);
          }}
        />
      )}
      {viewing && (
        <ViewModal refund={viewing} onClose={() => setViewing(null)} />
      )}
      {editing && (
        <EditRefundModal
          refund={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            updateRefund(editing.id, patch);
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

function CreateRefundModal({
  eligibleReturns,
  defaultDeduction,
  onClose,
  onSave,
}: {
  eligibleReturns: { id: string; label: string; customerName: string; orderId: string }[];
  defaultDeduction: number;
  onClose: () => void;
  onSave: (r: Refund) => void;
}) {
  const [requestId, setRequestId] = useState(eligibleReturns[0]?.id || "");
  const [customerName, setCustomerName] = useState(
    eligibleReturns[0]?.customerName || "",
  );
  const [orderId, setOrderId] = useState(eligibleReturns[0]?.orderId || "");
  const [amount, setAmount] = useState<number>(0);
  const [deduction, setDeduction] = useState<number>(defaultDeduction);
  const [method, setMethod] = useState("UPI");
  const [transactionId, setTransactionId] = useState("");
  const [status, setStatus] = useState<RefundStatus>("Pending");
  const [notes, setNotes] = useState("");

  const finalAmount = Math.max(0, amount - deduction);

  const handleRequestChange = (id: string) => {
    setRequestId(id);
    const f = eligibleReturns.find((x) => x.id === id);
    if (f) {
      setCustomerName(f.customerName);
      setOrderId(f.orderId);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Create New Refund"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="success"
            onClick={() => {
              if (!customerName.trim() || amount <= 0) {
                alert("Customer and a valid amount are required");
                return;
              }
              onSave({
                id: nextRefundId(),
                requestId,
                customerName,
                orderId,
                amount,
                deduction,
                finalAmount,
                method,
                transactionId,
                status,
                notes,
                createdAt: new Date().toISOString(),
              });
            }}
          >
            Save Refund
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Linked Return Request" className="sm:col-span-2">
          <Select
            value={requestId}
            onChange={(e) => handleRequestChange(e.target.value)}
          >
            <option value="">— None —</option>
            {eligibleReturns.map((r) => (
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
        <Field label="Order ID">
          <Input value={orderId} onChange={(e) => setOrderId(e.target.value)} />
        </Field>
        <Field label="Refund Amount (₹)" required>
          <Input
            type="number"
            min={0}
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value))}
            placeholder="0"
          />
        </Field>
        <Field
          label="Deduction Amount (₹)"
          hint={`Default: ₹${defaultDeduction} (shipping/restocking)`}
        >
          <Input
            type="number"
            min={0}
            value={deduction}
            onChange={(e) => setDeduction(Number(e.target.value))}
          />
        </Field>
        <Field label="Final Refund Amount (₹)" className="sm:col-span-2">
          <div className="flex items-center gap-3 rounded-lg border-2 border-emerald-200 bg-emerald-50 px-4 py-3">
            <IndianRupee size={20} className="text-emerald-700" />
            <div>
              <p className="text-2xl font-bold text-emerald-700">
                ₹{finalAmount.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-emerald-700/80">
                ₹{amount.toLocaleString("en-IN")} - ₹
                {deduction.toLocaleString("en-IN")} deduction
              </p>
            </div>
          </div>
        </Field>
        <Field label="Refund Method">
          <Select value={method} onChange={(e) => setMethod(e.target.value)}>
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as RefundStatus)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Transaction ID" className="sm:col-span-2" hint="Optional">
          <Input
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
            placeholder="e.g. UPI98837461"
          />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

function ViewModal({ refund, onClose }: { refund: Refund; onClose: () => void }) {
  return (
    <Modal
      open
      onClose={onClose}
      title={`Refund ${refund.id}`}
      size="lg"
      footer={<Button onClick={onClose}>Close</Button>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Info label="Status">
          <Badge tone={statusTone(refund.status)}>{refund.status}</Badge>
        </Info>
        <Info label="Linked Request" mono>
          {refund.requestId || "—"}
        </Info>
        <Info label="Customer">{refund.customerName}</Info>
        <Info label="Order ID" mono>
          {refund.orderId}
        </Info>
        <Info label="Refund Amount">
          ₹{refund.amount.toLocaleString("en-IN")}
        </Info>
        <Info label="Deduction">
          ₹{refund.deduction.toLocaleString("en-IN")}
        </Info>
        <Info label="Final Amount" full>
          <span className="text-emerald-700 font-bold text-lg">
            ₹{refund.finalAmount.toLocaleString("en-IN")}
          </span>
        </Info>
        <Info label="Method">{refund.method}</Info>
        <Info label="Transaction ID" mono>
          {refund.transactionId || "—"}
        </Info>
        <Info label="Created">{formatDate(refund.createdAt)}</Info>
        <Info label="Notes" full>
          {refund.notes || "—"}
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

function EditRefundModal({
  refund,
  onClose,
  onSave,
}: {
  refund: Refund;
  onClose: () => void;
  onSave: (patch: Partial<Refund>) => void;
}) {
  const [status, setStatus] = useState<RefundStatus>(refund.status);
  const [amount, setAmount] = useState(refund.amount);
  const [deduction, setDeduction] = useState(refund.deduction);
  const [method, setMethod] = useState(refund.method);
  const [transactionId, setTransactionId] = useState(refund.transactionId);
  const [notes, setNotes] = useState(refund.notes);

  const finalAmount = Math.max(0, amount - deduction);

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit ${refund.id}`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() =>
              onSave({
                status,
                amount,
                deduction,
                finalAmount,
                method,
                transactionId,
                notes,
              })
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
            onChange={(e) => setStatus(e.target.value as RefundStatus)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Method">
          <Select value={method} onChange={(e) => setMethod(e.target.value)}>
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Refund Amount (₹)">
          <Input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          />
        </Field>
        <Field label="Deduction (₹)">
          <Input
            type="number"
            value={deduction}
            onChange={(e) => setDeduction(Number(e.target.value))}
          />
        </Field>
        <Field label="Final Amount" className="sm:col-span-2">
          <div className="rounded-lg border-2 border-emerald-200 bg-emerald-50 px-3 py-2 text-lg font-bold text-emerald-700">
            ₹{finalAmount.toLocaleString("en-IN")}
          </div>
        </Field>
        <Field label="Transaction ID" className="sm:col-span-2">
          <Input
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
          />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}
