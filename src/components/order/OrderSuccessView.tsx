import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileImage,
  Info,
  Plus,
  Search,
} from 'lucide-react';
import { motion } from 'motion/react';
import { formatBdt } from '../../data/orderConfig';
import { SubmittedOrderRecord } from '../../services/orderService';
import { useStorefrontConfig } from '../../context/StorefrontConfigContext';
import { PaymentMethodBadge } from './PaymentMethodIcons';

interface OrderSuccessViewProps {
  order: SubmittedOrderRecord;
  onBackHome: () => void;
  onNewOrder: () => void;
  onTrackOrder?: (requestId: string) => void;
}

export const OrderSuccessView: React.FC<OrderSuccessViewProps> = ({
  order,
  onBackHome,
  onNewOrder,
  onTrackOrder,
}) => {
  const { deliveryNotice } = useStorefrontConfig();
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyRequestId = async () => {
    try {
      await navigator.clipboard.writeText(order.requestId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2400);
    } catch {
      setCopiedId(false);
    }
  };

  const formattedTime = new Date(order.submittedAtIso).toLocaleString(
    undefined,
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-3xl"
    >
      <div className="overflow-hidden rounded-3xl bg-white border border-[#F2D5E5] shadow-[0_24px_60px_-24px_rgba(13,20,56,0.18)]">
        {/* Top Confirmation Banner */}
        <div className="navy-card-gradient px-6 py-8 sm:px-10 sm:py-10 text-center text-white">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E60067] text-white glow-pink mb-5">
            <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight [text-wrap:balance]">
            Your request has been submitted successfully!
          </h1>

          {deliveryNotice.enabled ? (
            <div className="mt-4 max-w-xl mx-auto rounded-2xl bg-white/8 border border-white/15 px-5 py-4 text-left sm:text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FF7AB6]">
                {deliveryNotice.title} &middot; {deliveryNotice.estimatedTime}
              </p>
              <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-white/90">
                {deliveryNotice.description}
              </p>
            </div>
          ) : (
            <p className="mt-3.5 max-w-xl mx-auto text-sm sm:text-base leading-relaxed text-white/85">
              Please stay active and keep your WhatsApp/IMO number available.
              Our team will contact you soon after payment verification.
            </p>
          )}

          {/* Clear Initial Pending Status */}
          <div className="mt-6 inline-flex items-center gap-2.5 rounded-xl bg-amber-400/15 border border-amber-300/35 px-4 py-2.5 text-sm font-bold text-[#FFD54F]">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Status: {order.status}</span>
          </div>
        </div>

        {/* Body Details */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Request ID Box */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#FFF5FA] border border-[#F2D1E3] p-5">
            <div>
              <p className="text-xs font-semibold text-[#8C3660]">
                {order.persistenceMode === 'firestore'
                  ? 'Order Request ID'
                  : 'Temporary Request ID (Frontend Demo)'}
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#0D1438] tabular-nums">
                {order.requestId}
              </p>
              <p className="mt-1 text-xs text-[#646B8E]">
                Submitted on {formattedTime}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyRequestId}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E60067]/30 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0D1438] hover:border-[#E60067] hover:text-[#E60067] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E60067]"
            >
              {copiedId ? (
                <>
                  <Check className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                  <span>Request ID Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#E60067]" aria-hidden="true" />
                  <span>Copy Request ID</span>
                </>
              )}
            </button>
          </div>

          {/* Order Summary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
            {/* Package & Payment Summary */}
            <div className="space-y-3">
              <h2 className="font-display text-base font-bold text-[#0D1438] pb-2 border-b border-[#F4DFEA]">
                Package &amp; Payment Details
              </h2>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#5E6588]">Selected Package</dt>
                  <dd className="font-bold text-[#0D1438] text-right">
                    {order.packageName}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5E6588]">Payable Amount</dt>
                  <dd className="font-display text-base font-extrabold text-[#E60067] tabular-nums">
                    {formatBdt(order.payableAmount)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5E6588]">Payment Method</dt>
                  <dd className="inline-flex items-center gap-2 font-bold text-[#0D1438]">
                    <PaymentMethodBadge method={order.payment.methodId} size="sm" />
                    <span>{order.payment.methodName}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5E6588]">Sender Mobile</dt>
                  <dd className="font-semibold text-[#0D1438] tabular-nums">
                    {order.payment.senderMobileNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5E6588]">Transaction ID</dt>
                  <dd className="font-mono font-bold text-[#0D1438]">
                    {order.payment.transactionId}
                  </dd>
                </div>
                {order.payment.screenshotFileName && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#5E6588]">Screenshot</dt>
                    <dd className="inline-flex items-center gap-1.5 font-medium text-[#0D1438] truncate max-w-[190px]">
                      <FileImage
                        className="w-4 h-4 text-[#E60067] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {order.payment.screenshotFileName}
                      </span>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Customer Details */}
            <div className="space-y-3">
              <h2 className="font-display text-base font-bold text-[#0D1438] pb-2 border-b border-[#F4DFEA]">
                Customer Information
              </h2>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#5E6588]">Full Name</dt>
                  <dd className="font-bold text-[#0D1438] text-right">
                    {order.customer.fullName}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5E6588]">Mobile Number</dt>
                  <dd className="font-semibold text-[#0D1438] tabular-nums">
                    {order.customer.mobileNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5E6588]">WhatsApp Number</dt>
                  <dd className="font-semibold text-[#0D1438] tabular-nums">
                    {order.customer.whatsappNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5E6588]">IMO Number</dt>
                  <dd className="font-semibold text-[#0D1438] tabular-nums">
                    {order.customer.imoNumber ?? 'Not provided'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#5E6588]">Order Status</dt>
                  <dd className="font-bold text-[#B45309]">{order.status}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Persistence & Manual Verification Notice */}
          <div className="flex items-start gap-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs sm:text-sm text-[#475569]">
            <Info
              className="w-4 h-4 text-[#0D1438] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              {order.persistenceMode === 'firestore' ? (
                <>
                  <strong>Manual Verification Required:</strong> Your order
                  request has been recorded in our system with status{' '}
                  <strong>Payment Verification Pending</strong>. Our admin team
                  will verify your Transaction ID before starting your app
                  setup.
                </>
              ) : (
                <>
                  <strong>Frontend Demonstration Preview:</strong> This Request
                  ID is temporarily generated in your browser and is not yet
                  saved to a database.
                </>
              )}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3 pt-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {onTrackOrder && (
                <button
                  type="button"
                  onClick={() => onTrackOrder(order.requestId)}
                  className="inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-6 py-3.5 text-sm sm:text-base font-bold text-white glow-pink transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Track Order Status</span>
                </button>
              )}

              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E7CEDC] bg-white px-5 py-3.5 text-sm sm:text-base font-bold text-[#0D1438] hover:border-[#E60067] hover:text-[#E60067] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Homepage</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onNewOrder}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E7CEDC] bg-white px-5 py-3.5 text-sm sm:text-base font-bold text-[#0D1438] hover:border-[#E60067] hover:text-[#E60067] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Submit Another Request</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
