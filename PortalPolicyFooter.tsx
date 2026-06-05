import { Mail, MessageCircle, Clock, Info } from "lucide-react";

export function PortalPolicyFooter() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          Return & Refund Policy
        </h3>
        <p className="text-sm text-slate-600 mb-4">
          Please review our Return and Exchange Policy carefully before initiating
          a request. To start a return, enter your order number along with your
          registered email ID or mobile number.
        </p>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 mb-6">
          <h4 className="font-semibold text-amber-900 flex items-center gap-2">
            <Info size={16} /> ⚠ Important Notice
          </h4>
          <p className="text-sm text-amber-800">
            ₹200 reverse shipment charge applies per product.
          </p>
          <p className="text-sm text-amber-800">
            COD orders are refunded as Store Credit only.
          </p>
        </div>

        <div className="space-y-4">
          <h4 className="text-base font-bold text-slate-900">Need Assistance?</h4>
          <p className="text-sm text-slate-600">
            For any return, exchange, refund or pickup-related queries, please
            contact our support team.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="mailto:ashtomamk@gmail.com"
              className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors"
            >
              <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700">
                <Mail size={18} />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-500">
                  Support Email
                </p>
                <p className="text-sm font-medium text-slate-900">
                  ashtomamk@gmail.com
                </p>
              </div>
            </a>

            <a
              href="https://wa.me/918796322955"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors"
            >
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
                <MessageCircle size={18} />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-500">
                  WhatsApp Now
                </p>
                <p className="text-sm font-medium text-slate-900">
                  +91 87963 22955
                </p>
              </div>
            </a>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-lg border border-slate-200">
            <Clock size={14} />
            <p>
              <span className="font-semibold text-slate-700">Response Time:</span>{" "}
              Monday–Saturday | 10:00 AM – 6:00 PM
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
