import { useRef, useState } from "react";
import {
  ShoppingBag,
  RotateCcw,
  Repeat,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Upload,
  Shield,
  Clock,
  IndianRupee,
  AlertCircle,
  X,
} from "lucide-react";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Field, Input, Select, Textarea } from "../components/FormFields";
import { useApp } from "../store/AppContext";

import { fileToDataUrl } from "../utils/helpers";
import { useToast } from "../components/Toast";
import { SIZES, type ExchangeRequest, type ReturnRequest } from "../types";
import { PortalPolicyFooter } from "../components/PortalPolicyFooter";

type Step = "verify" | "choose" | "return-form" | "exchange-form" | "success";

const REASONS_RETURN = [
  "Size too small",
  "Size too large",
  "Product damaged",
  "Wrong product delivered",
  "Not as described",
  "Quality issue",
  "Changed my mind",
  "Other",
];

const REASONS_EXCHANGE = [
  "Need a different size",
  "Want different colour",
  "Size and colour change",
  "Wrong size ordered",
  "Style preference",
  "Other",
];

export function ReturnPortal() {
  const { addReturn, addExchange } = useApp();
  const toast = useToast();
  const [step, setStep] = useState<Step>("verify");
  const [orderId, setOrderId] = useState("");
  const [contact, setContact] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [createdId, setCreatedId] = useState("");
  const [createdType, setCreatedType] = useState<"Return" | "Exchange">("Return");

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError("");
    if (!orderId.trim() || !contact.trim()) {
      setVerifyError("Please enter both Order ID and Mobile / Email.");
      return;
    }
    if (orderId.trim().length < 3) {
      setVerifyError("Order ID looks too short. Please check your order.");
      return;
    }
    setStep("choose");
  };

  const reset = () => {
    setOrderId("");
    setContact("");
    setVerifyError("");
    setStep("verify");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Hero */}
      <Card className="overflow-hidden bg-gradient-to-br from-amber-50 via-white to-orange-50 border-amber-200">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200">
            <ShoppingBag size={26} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              AMHUK / ASHTOM Customer Portal
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              Easy Returns & Exchanges
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Submit your return or exchange request in just a few simple steps.
            </p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Feature
            icon={<Clock size={16} />}
            title="7-Day Window"
            desc="From delivery date"
          />
          <Feature
            icon={<Shield size={16} />}
            title="100% Safe"
            desc="Quality assured pickup"
          />
          <Feature
            icon={<IndianRupee size={16} />}
            title="Quick Refund"
            desc="To original payment"
          />
        </div>
      </Card>

      {/* Stepper */}
      <Stepper step={step} setStep={setStep} />

      {step === "verify" && (
        <Card>
          <h3 className="text-lg font-semibold text-slate-900">
            Verify Your Order
          </h3>
          <p className="mb-5 text-sm text-slate-500">
            Enter your Order ID and registered mobile number or email to begin.
          </p>
          <form className="space-y-4" onSubmit={handleVerify}>
            <Field label="Order ID" required>
              <Input
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g. AMK-20451"
                autoFocus
              />
            </Field>
            <Field
              label="Mobile Number or Email"
              required
              hint="Use the contact you provided at checkout"
            >
              <Input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="9876543210 or you@example.com"
              />
            </Field>
            {verifyError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {verifyError}
              </div>
            )}
            <Button type="submit" size="lg" icon={<ArrowRight size={18} />}>
              Continue
            </Button>
          </form>
        </Card>
      )}

      {step === "verify" && <PortalPolicyFooter />}

      {step === "choose" && (
        <Card>
          <h3 className="text-lg font-semibold text-slate-900">
            What would you like to do?
          </h3>
          <p className="mb-5 text-sm text-slate-500">
            Order <span className="font-mono font-semibold">{orderId}</span>{" "}
            verified successfully. Choose one option below.
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ChoiceCard
              onClick={() => setStep("return-form")}
              icon={<RotateCcw size={28} />}
              accent="rose"
            />
            <ChoiceCard
              onClick={() => setStep("exchange-form")}
              icon={<Repeat size={28} />}
              accent="indigo"
            />
          </div>
          <div className="mt-5">
            <Button variant="ghost" onClick={reset} icon={<ArrowLeft size={16} />}>
              Back
            </Button>
          </div>
        </Card>
      )}

      {step === "return-form" && (
        <ReturnForm
          prefillOrderId={orderId}
          prefillContact={contact}
          onBack={() => setStep("choose")}
          onSubmit={(req) => {
            addReturn(req);
            setCreatedId(req.id);
            setCreatedType("Return");
            toast.success(
              `Your Return ID is ${req.id}. We'll review within 24 hours.`,
              "Return Request Submitted Successfully",
            );
            setStep("success");
          }}
          onError={(msg) =>
            toast.error(msg, "Please fix the highlighted fields")
          }
        />
      )}

      {step === "exchange-form" && (
        <ExchangeForm
          prefillOrderId={orderId}
          prefillContact={contact}
          onBack={() => setStep("choose")}
          onSubmit={(req) => {
            addExchange(req);
            setCreatedId(req.id);
            setCreatedType("Exchange");
            toast.success(
              `Your Exchange ID is ${req.id}. We'll review within 24 hours.`,
              "Exchange Request Submitted Successfully",
            );
            setStep("success");
          }}
          onError={(msg) =>
            toast.error(msg, "Please fix the highlighted fields")
          }
        />
      )}

      {step === "success" && (
        <SuccessView
          id={createdId}
          type={createdType}
          onAnother={() => {
            setOrderId("");
            setContact("");
            setStep("verify");
          }}
        />
      )}
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg bg-white/70 border border-amber-100 px-3 py-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
        {icon}
      </div>
      <div className="leading-tight">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
    </div>
  );
}

function Stepper({ step, setStep }: { step: Step, setStep: (s: Step) => void }) {
  const steps = [
    { k: ["verify"], label: "Verify" },
    { k: ["choose"], label: "Choose" },
    { k: ["return-form", "exchange-form"], label: "Details" },
    { k: ["success"], label: "Done" },
  ];
  
  const idx = steps.findIndex((s) => s.k.includes(step));

  const handleStepClick = (i: number) => {
    // Only allow navigating backwards to completed steps
    if (i < idx) {
      if (i === 0) setStep("verify");
      else if (i === 1) setStep("choose");
      else if (i === 2) {
        // Can only go back to details if form was already started
        setStep(step === "exchange-form" ? "exchange-form" : "return-form");
      }
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 px-2">
      {steps.map((s, i) => (
        <button
          key={s.label}
          type="button"
          onClick={() => handleStepClick(i)}
          disabled={i > idx}
          className={`flex flex-1 items-center ${i > idx ? "cursor-not-allowed" : "cursor-pointer"}`}
        >
          <div className="flex flex-col items-center gap-1 w-full">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                i < idx
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : i === idx
                  ? "bg-slate-900 text-white ring-4 ring-slate-900/10"
                  : "bg-slate-200 text-slate-500"
              }`}
            >
              {i < idx ? <CheckCircle2 size={16} /> : i + 1}
            </div>
            <span
              className={`text-[10px] font-medium transition-colors ${
                i <= idx ? "text-slate-900" : "text-slate-500"
              }`}
            >
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={`mx-2 h-0.5 flex-1 rounded-full transition-colors duration-300 ${
                i < idx ? "bg-emerald-600" : "bg-slate-200"
              }`}
            />
          )}
        </button>
      ))}
    </div>
  );
}

function ChoiceCard({
  onClick,
  icon,
  accent,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  accent: "rose" | "indigo";
}) {
  const colours = {
    rose: "from-rose-500 to-rose-600 shadow-rose-200 hover:border-rose-300",
    indigo:
      "from-indigo-500 to-indigo-600 shadow-indigo-200 hover:border-indigo-300",
  } as const;

  const isReturn = accent === "rose";
  
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col items-start gap-3 rounded-2xl border-2 border-slate-200 bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg ${colours[accent]}`}
    >
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${
          isReturn
            ? "from-rose-500 to-rose-600 shadow-rose-200"
            : "from-indigo-500 to-indigo-600 shadow-indigo-200"
        }`}
      >
        {icon}
      </div>
      <div>
        <h4 className="text-lg font-bold text-slate-900">
            {isReturn ? "Return" : "Exchange"}
        </h4>
        <p className="mt-1 text-sm text-slate-600">
            {isReturn 
                ? <>Please note: A reverse shipment charge of <span className="font-bold text-rose-600">₹200 per product</span> will be deducted from your refund amount as per our return policy.</>
                : <>Exchange your product completely <span className="font-bold text-indigo-600">Free of Cost</span>. Simply select your preferred size or color.</>}
        </p>
      </div>
      <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-slate-700 group-hover:text-slate-900">
        Start <ArrowRight size={14} />
      </span>
    </button>
  );
}

function ErrorBanner({
  errors,
  onClose,
}: {
  errors: Record<string, string>;
  onClose: () => void;
}) {
  const keys = Object.keys(errors);
  if (keys.length === 0) return null;
  return (
    <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 sm:col-span-2">
      <div className="flex items-start gap-3">
        <AlertCircle
          size={18}
          className="mt-0.5 flex-shrink-0 text-rose-600"
        />
        <div className="flex-1">
          <p className="text-sm font-semibold text-rose-900">
            Please fill in {keys.length} required {keys.length === 1 ? "field" : "fields"}:
          </p>
          <ul className="mt-1 list-inside list-disc text-xs text-rose-700">
            {keys.slice(0, 6).map((k) => (
              <li key={k}>{prettyKey(k)}</li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-rose-600 hover:bg-rose-100"
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

function prettyKey(k: string): string {
  const map: Record<string, string> = {
    customerName: "Customer Name",
    orderId: "Order ID",
    mobile: "Mobile or Email",
    size: "Size",
    colour: "Colour",
    currentSize: "Current Size",
    requestedSize: "Requested Size",
    currentColour: "Current Colour",
    requestedColour: "Requested Colour",
    reason: "Reason",
  };
  return map[k] || k;
}

function ReturnForm({
  prefillOrderId,
  prefillContact,
  onBack,
  onSubmit,
  onError,
}: {
  prefillOrderId: string;
  prefillContact: string;
  onBack: () => void;
  onSubmit: (r: ReturnRequest) => void;
  onError: (msg: string) => void;
}) {
  const isEmail = prefillContact.includes("@");
  const [data, setData] = useState({
    customerName: "",
    orderId: prefillOrderId,
    mobile: isEmail ? "" : prefillContact,
    email: isEmail ? prefillContact : "",
    productName: "",
    size: "",
    colour: "",
    reason: "",
    comments: "",
  });
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const onFile = async (f: File | null) => {
    if (!f) {
      setImageDataUrl(undefined);
      return;
    }
    if (f.size > 3 * 1024 * 1024) {
      onError("Image must be under 3MB");
      return;
    }
    try {
      const url = await fileToDataUrl(f);
      setImageDataUrl(url);
    } catch {
      onError("Failed to read image file.");
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!data.customerName.trim()) e.customerName = "Required";
    if (!data.orderId.trim()) e.orderId = "Required";
    if (!data.mobile.trim() && !data.email.trim())
      e.mobile = "Mobile or Email required";
    if (!data.size) e.size = "Required";
    if (!data.colour.trim()) e.colour = "Required";
    if (!data.reason) e.reason = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) {
      onError("Please fill all required fields marked with *");
      return;
    }
    setSubmitting(true);
    try {
      const { supabase } = await import("../lib/supabase");
      const { generateRequestId } = await import("../utils/idGenerator");
      
      const requestId = await generateRequestId("return");
      const req = {
        request_id: requestId,
        customer_name: data.customerName.trim(),
        order_id: data.orderId.trim(),
        mobile_number: data.mobile.trim(),
        email: data.email.trim(),
        product_name: data.productName.trim(),
        size: data.size.toString(),
        colour: data.colour.trim(),
        reason: data.reason,
        additional_comments: data.comments.trim(),
        image_data_url: imageDataUrl,
        status: "Pending",
        created_at: new Date().toISOString(),
      };

      const { data: inserted, error } = await supabase
        .from("return_requests")
        .insert(req)
        .select()
        .single();

      if (error) throw error;

      onSubmit({
        ...req,
        id: inserted.id,
        requestId: inserted.request_id,
        customerName: inserted.customer_name,
        orderId: inserted.order_id,
        mobile: inserted.mobile_number,
        productName: inserted.product_name,
        comments: inserted.additional_comments,
        createdAt: inserted.created_at,
        notes: "",
      } as ReturnRequest);
    } catch (err: any) {
      console.error("Return submit failed", err);
      onError(err.message || "Could not submit. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Return Request</h3>
          <p className="text-sm text-slate-500">
            Please fill out all required fields below.
          </p>
        </div>
        <Button variant="ghost" onClick={onBack} icon={<ArrowLeft size={16} />}>
          Back
        </Button>
      </div>
      <form
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit}
        noValidate
      >
        {Object.keys(errors).length > 0 && (
          <ErrorBanner errors={errors} onClose={() => setErrors({})} />
        )}
        <Field label="Customer Name" required error={errors.customerName}>
          <Input
            value={data.customerName}
            onChange={(e) => setData({ ...data, customerName: e.target.value })}
            placeholder="Full name"
          />
        </Field>
        <Field label="Order ID" required error={errors.orderId}>
          <Input
            value={data.orderId}
            onChange={(e) => setData({ ...data, orderId: e.target.value })}
            placeholder="AMK-20451"
          />
        </Field>
        <Field label="Mobile Number" error={errors.mobile}>
          <Input
            value={data.mobile}
            onChange={(e) => setData({ ...data, mobile: e.target.value })}
            placeholder="10-digit mobile"
            inputMode="tel"
          />
        </Field>
        <Field label="Email">
          <Input
            type="email"
            value={data.email}
            onChange={(e) => setData({ ...data, email: e.target.value })}
            placeholder="you@example.com"
          />
        </Field>
        <Field
          label="Product Name"
          className="sm:col-span-2"
        >
          <Input
            value={data.productName}
            onChange={(e) => setData({ ...data, productName: e.target.value })}
            placeholder="e.g. ASHTOM Cotton Kurti - Floral Print"
          />
        </Field>
        <Field label="Size" required error={errors.size}>
          <Select
            value={data.size}
            onChange={(e) => setData({ ...data, size: e.target.value })}
          >
            <option value="">Select size</option>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Colour" required error={errors.colour}>
          <Input
            value={data.colour}
            onChange={(e) => setData({ ...data, colour: e.target.value })}
            placeholder="Enter Colour"
          />
        </Field>
        <Field
          label="Reason for Return"
          required
          error={errors.reason}
          className="sm:col-span-2"
        >
          <Select
            value={data.reason}
            onChange={(e) => setData({ ...data, reason: e.target.value })}
          >
            <option value="">Select a reason</option>
            {REASONS_RETURN.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Additional Comments"
          className="sm:col-span-2"
          hint="Optional - share more about the issue"
        >
          <Textarea
            value={data.comments}
            onChange={(e) => setData({ ...data, comments: e.target.value })}
            placeholder="Tell us more about the issue..."
          />
        </Field>
        <Field label="Product Image" hint="JPG/PNG, max 3MB" className="sm:col-span-2">
          <ImageUploader value={imageDataUrl} onChange={onFile} />
        </Field>
        <div className="sm:col-span-2 mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Button variant="outline" onClick={onBack} type="button">
            Cancel
          </Button>
          <Button
            type="submit"
            size="lg"
            variant="secondary"
            disabled={submitting}
            icon={<CheckCircle2 size={18} />}
          >
            {submitting ? "Submitting..." : "Submit Return Request"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function ExchangeForm({
  prefillOrderId,
  prefillContact,
  onBack,
  onSubmit,
  onError,
}: {
  prefillOrderId: string;
  prefillContact: string;
  onBack: () => void;
  onSubmit: (r: ExchangeRequest) => void;
  onError: (msg: string) => void;
}) {
  const isEmail = prefillContact.includes("@");
  const [data, setData] = useState<{
    customerName: string;
    orderId: string;
    mobile: string;
    email: string;
    productName: string;
    currentSize: number | string;
    requestedSize: number | string;
    currentColour: string;
    requestedColour: string;
    reason: string;
    comments: string;
  }>({
    customerName: "",
    orderId: prefillOrderId,
    mobile: isEmail ? "" : prefillContact,
    email: isEmail ? prefillContact : "",
    productName: "",
    currentSize: "",
    requestedSize: "",
    currentColour: "",
    requestedColour: "",
    reason: "",
    comments: "",
  });
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const onFile = async (f: File | null) => {
    if (!f) {
      setImageDataUrl(undefined);
      return;
    }
    if (f.size > 3 * 1024 * 1024) {
      onError("Image must be under 3MB");
      return;
    }
    try {
      const url = await fileToDataUrl(f);
      setImageDataUrl(url);
    } catch {
      onError("Failed to read image file.");
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!data.customerName.trim()) e.customerName = "Required";
    if (!data.orderId.trim()) e.orderId = "Required";
    if (!data.mobile.trim() && !data.email.trim())
      e.mobile = "Mobile or Email required";
    if (!data.currentSize) e.currentSize = "Required";
    if (!data.requestedSize) e.requestedSize = "Required";
    if (!data.currentColour.trim()) e.currentColour = "Required";
    if (!data.requestedColour.trim()) e.requestedColour = "Required";
    if (!data.reason) e.reason = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (submitting) return;

    if (!validate()) {
      onError("Please fill all required fields marked with *");
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setSubmitting(true);
    try {
      const { supabase } = await import("../lib/supabase");
      const { generateRequestId } = await import("../utils/idGenerator");
      
      const requestId = await generateRequestId("exchange");
      const req = {
        request_id: requestId,
        customer_name: data.customerName.trim(),
        order_id: data.orderId.trim(),
        mobile_number: data.mobile.trim(),
        email: data.email.trim(),
        product_name: data.productName.trim(),
        current_size: Number(data.currentSize),
        requested_size: Number(data.requestedSize),
        current_colour: data.currentColour.trim(),
        requested_colour: data.requestedColour.trim(),
        reason: data.reason,
        additional_comments: data.comments.trim(),
        image_data_url: imageDataUrl,
        status: "Pending",
        created_at: new Date().toISOString(),
      };

      const { data: inserted, error } = await supabase
        .from("exchange_requests")
        .insert(req)
        .select()
        .single();
      
      if (error) throw error;
      
      onSubmit({
        ...req,
        id: inserted.id,
        requestId: inserted.request_id,
        customerName: inserted.customer_name,
        orderId: inserted.order_id,
        mobile: inserted.mobile_number,
        productName: inserted.product_name,
        currentSize: inserted.current_size,
        requestedSize: inserted.requested_size,
        currentColour: inserted.current_colour,
        requestedColour: inserted.requested_colour,
        comments: inserted.additional_comments,
        createdAt: inserted.created_at,
        notes: "",
      } as ExchangeRequest);
    } catch (err: any) {
      console.error("Exchange submit failed", err);
      onError(err.message || "Could not submit. Please try again.");
      setSubmitting(false);
    }
  };

  const handleSubmitClick = () => {
    // Programmatic submit as a safety-net so the button is ALWAYS clickable,
    // even if the wrapping <form> isn't picking up the submit event.
    if (formRef.current) {
      formRef.current.requestSubmit();
    }
  };

  return (
    <Card>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Exchange Request
          </h3>
          <p className="text-sm text-slate-500">
            Tell us what you have and what you want instead.
          </p>
        </div>
        <Button variant="ghost" onClick={onBack} icon={<ArrowLeft size={16} />}>
          Back
        </Button>
      </div>
      <form
        ref={formRef}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit}
        noValidate
      >
        {Object.keys(errors).length > 0 && (
          <ErrorBanner errors={errors} onClose={() => setErrors({})} />
        )}
        <Field label="Customer Name" required error={errors.customerName}>
          <Input
            value={data.customerName}
            onChange={(e) => setData({ ...data, customerName: e.target.value })}
            placeholder="Full name"
          />
        </Field>
        <Field label="Order ID" required error={errors.orderId}>
          <Input
            value={data.orderId}
            onChange={(e) => setData({ ...data, orderId: e.target.value })}
            placeholder="AMK-20451"
          />
        </Field>
        <Field label="Mobile Number" error={errors.mobile}>
          <Input
            value={data.mobile}
            onChange={(e) => setData({ ...data, mobile: e.target.value })}
            placeholder="10-digit mobile"
            inputMode="tel"
          />
        </Field>
        <Field label="Email">
          <Input
            type="email"
            value={data.email}
            onChange={(e) => setData({ ...data, email: e.target.value })}
            placeholder="you@example.com"
          />
        </Field>
        <Field
          label="Product Name"
          className="sm:col-span-2"
        >
          <Input
            value={data.productName}
            onChange={(e) => setData({ ...data, productName: e.target.value })}
            placeholder="Product you received"
          />
        </Field>
        <Field label="Current Size" required error={errors.currentSize}>
          <Select
            value={data.currentSize}
            onChange={(e) => setData({ ...data, currentSize: Number(e.target.value) })}
          >
            <option value="">Select size</option>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Requested Size" required error={errors.requestedSize}>
          <Select
            value={data.requestedSize}
            onChange={(e) => setData({ ...data, requestedSize: Number(e.target.value) })}
          >
            <option value="">Select size</option>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Current Colour" required error={errors.currentColour}>
          <Input
            type="text"
            value={data.currentColour}
            onChange={(e) =>
              setData({ ...data, currentColour: e.target.value })
            }
            placeholder="Enter Current Colour"
            autoComplete="off"
          />
        </Field>
        <Field
          label="Requested Colour"
          required
          error={errors.requestedColour}
        >
          <Input
            type="text"
            value={data.requestedColour}
            onChange={(e) =>
              setData({ ...data, requestedColour: e.target.value })
            }
            placeholder="Enter Requested Colour"
            autoComplete="off"
          />
        </Field>
        <Field
          label="Reason for Exchange"
          required
          error={errors.reason}
          className="sm:col-span-2"
        >
          <Select
            value={data.reason}
            onChange={(e) => setData({ ...data, reason: e.target.value })}
          >
            <option value="">Select a reason</option>
            {REASONS_EXCHANGE.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Additional Comments"
          className="sm:col-span-2"
          hint="Optional"
        >
          <Textarea
            value={data.comments}
            onChange={(e) => setData({ ...data, comments: e.target.value })}
            placeholder="Anything else we should know..."
          />
        </Field>
        <Field
          label="Product Image"
          hint="JPG/PNG, max 3MB"
          className="sm:col-span-2"
        >
          <ImageUploader value={imageDataUrl} onChange={onFile} />
        </Field>
        <div className="sm:col-span-2 mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Button variant="outline" onClick={onBack} type="button">
            Cancel
          </Button>
          <Button
            type="submit"
            size="lg"
            variant="secondary"
            disabled={submitting}
            icon={<CheckCircle2 size={18} />}
            onClick={handleSubmitClick}
          >
            {submitting ? "Submitting..." : "Submit Exchange Request"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function ImageUploader({
  value,
  onChange,
}: {
  value?: string;
  onChange: (f: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-4">
      <label
        className="flex h-24 w-24 flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 transition-colors hover:border-slate-400 hover:bg-slate-100"
        title="Click to upload"
      >
        {value ? (
          <img src={value} alt="Preview" className="h-full w-full object-cover" />
        ) : (
          <div className="text-center text-slate-400">
            <Upload size={20} className="mx-auto" />
            <span className="mt-1 block text-[10px]">Upload</span>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            onChange(e.target.files?.[0] || null);
            // Allow re-uploading the same file
            if (inputRef.current) inputRef.current.value = "";
          }}
        />
      </label>
      <div className="text-xs text-slate-500">
        <p>Click the box to upload a product photo.</p>
        <p>This helps us verify the issue faster.</p>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="mt-1 font-medium text-rose-600 hover:underline"
          >
            Remove image
          </button>
        )}
      </div>
    </div>
  );
}

function SuccessView({
  id,
  type,
  onAnother,
}: {
  id: string;
  type: "Return" | "Exchange";
  onAnother: () => void;
}) {
  return (
    <Card className="text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <CheckCircle2 size={32} />
      </div>
      <h3 className="mt-4 text-2xl font-bold text-slate-900">
        Request Submitted!
      </h3>
      <p className="mt-2 text-sm text-slate-600">
        Your {type.toLowerCase()} request has been received. Our team will
        review and contact you within 24 hours.
      </p>
      <div className="mt-5 inline-flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-6 py-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Your {type} ID
        </p>
        <p className="font-mono text-2xl font-bold text-slate-900">{id}</p>
        <p className="text-xs text-slate-500">
          Save this ID for tracking your request
        </p>
      </div>
      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button variant="secondary" size="lg" onClick={onAnother}>
          Submit Another Request
        </Button>
      </div>
    </Card>
  );
}
