import { Mail, MessageCircle, Clock } from "lucide-react";

export function PolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 p-4 lg:p-8 text-slate-800">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Return & Refund Policy</h1>
        <p>At AMHUK / ASHTOM, we strive to ensure you love your purchase. However, if you are not completely satisfied, we are here to help.</p>
        
        <h2 className="text-xl font-semibold text-slate-900">Return Window</h2>
        <p>You can raise a return or exchange request within 7 days of the delivery date.</p>
        
        <h2 className="text-xl font-semibold text-slate-900">Eligibility</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Items must be unused, unwashed, and in original packaging with tags.</li>
          <li>Product image evidence is required for damaged or incorrect items.</li>
        </ul>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 space-y-2">
        <h3 className="font-semibold text-amber-900 flex items-center gap-2">
          ⚠ Important Notice
        </h3>
        <p className="text-sm text-amber-800">₹200 reverse shipment charge applies per product.</p>
        <p className="text-sm text-amber-800">COD orders are refunded as Store Credit only.</p>
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900">Need Assistance?</h2>
        <p>For any return, exchange, refund or pickup-related queries, please contact our support team.</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href="mailto:ashtomamk@gmail.com"
            className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700">
              <Mail size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Support Email</p>
              <p className="font-medium text-slate-900">ashtomamk@gmail.com</p>
            </div>
          </a>
          
          <a
            href="https://wa.me/918796322955"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
              <MessageCircle size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">WhatsApp Now</p>
              <p className="font-medium text-slate-900">+91 87963 22955</p>
            </div>
          </a>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-100 p-3 rounded-lg">
          <Clock size={16} />
          <p>
            <span className="font-semibold">Response Time:</span> Monday–Saturday | 10:00 AM – 6:00 PM
          </p>
        </div>
      </div>
    </div>
  );
}
