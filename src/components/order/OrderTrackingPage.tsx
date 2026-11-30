import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from '../BrandLogo';
import { useStorefrontConfig } from '../../context/StorefrontConfigContext';
import { formatBdt } from '../../data/orderConfig';
import {
  OrderTrackingResult,
  isValidPhoneNumber,
  lookupOrderForTracking,
} from '../../services/orderService';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '../admin/StatusBadge';

interface OrderTrackingPageProps {
  initialRequestId?: string;
  onBackHome: () => void;
  onStartOrder: () => void;
}

const PROGRESS_STEPS = [
  {
    key: 'submitted',
    label: 'Request Submitted',
    description: 'Order received and queued for manual payment verification.',
  },
  {
    key: 'verified',
    label: 'Payment Verified',
    description: 'Admin verified your Transaction ID and marked the order Paid.',
  },
  {
    key: 'processing',
    label: 'Setting Up App',
    description: 'Our team is configuring your SMM Panel App and Website.',
  },
  {
    key: 'completed',
    label: 'Order Completed',
    description: 'Your app and website setup is complete and ready to launch.',
  },
];

function getProgressStepIndex(order: OrderTrackingResult): number {
  if (
    order.orderStatus === 'Payment Rejected' ||
    order.orderStatus === 'Order Rejected' ||
    order.paymentStatus === 'Payment Rejected'
  ) {
    return -1;
  }
  if (order.orderStatus === 'Completed') return 3;
  if (order.orderStatus === 'Processing') return 2;
  if (order.orderStatus === 'Paid' || order.paymentStatus === 'Verified') {
    return 1;
  }
  return 0;
}

export const OrderTrackingPage: React.FC<OrderTrackingPageProps> = ({
  initialRequestId = '',
  onBackHome,
  onStartOrder,
}) => {
  const { websiteConfig, deliveryNotice } = useStorefrontConfig();

  const [requestId, setRequestId] = useState(initialRequestId);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [result, setResult] = useState<OrderTrackingResult | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldError(null);
    setNotFound(false);
    setLookupError(null);

    const cleanId = requestId.trim().toUpperCase();
    const cleanPhone = phoneNumber.trim();

    if (!cleanId || cleanId.length < 6 || !/^[A-Z0-9_-]+$/.test(cleanId)) {
      setFieldError(
        'Please enter a valid Order Request ID (e.g., AB-261129-XXXXX).'
      );
      return;
    }

    if (!cleanPhone || !isValidPhoneNumber(cleanPhone)) {
      setFieldError(
        'Please enter the registered mobile number used when submitting your order (e.g., 017XXXXXXXX).'
      );
      return;
    }

    setSearching(true);
    try {
      const found = await lookupOrderForTracking(cleanId, cleanPhone);
      if (!found) {
        setResult(null);
        setNotFound(true);
      } else {
        setResult(found);
      }
    } catch {
      setResult(null);
      setLookupError(
        'Unable to check order status right now. Please check your connection and try again.'
      );
    } finally {
      setSearching(false);
    }
  };

  const handleCopyId = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.requestId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2200);
    } catch {
      setCopiedId(false);
    }
  };

  const stepIndex = result ? getProgressStepIndex(result) : -1;
  const isRejected =
    result !== null &&
    (result.orderStatus === 'Payment Rejected' ||
      result.orderStatus === 'Order Rejected' ||
      result.paymentStatus === 'Payment Rejected');

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FC] text-[#0D1438]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#F3D7E6]">
        <div className="mx-auto flex h-14 sm:h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E60067] rounded-lg min-w-0"
            aria-label={`Return to ${websiteConfig.websiteName} homepage`}
          >
            <BrandLogo
              variant="light"
              size="md"
              websiteName={websiteConfig.websiteName}
              logoUrl={websiteConfig.logoUrl}
            />
          </button>

          <p className="hidden md:block text-sm font-semibold text-[#5E6588] whitespace-nowrap">
            Customer Order Status Tracking
          </p>

          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[40px] inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#EED0E2] bg-white px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-[#0D1438] hover:border-[#E60067] hover:text-[#E60067] active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
            <span className="hidden sm:inline">to Home</span>
          </button>
        </div>
      </header>

      <main className="flex-1 py-6 sm:py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Page Header */}
          <div className="text-center max-w-xl mx-auto">
            <p className="text-xs sm:text-sm font-bold text-[#C20058] mb-1.5">
              {websiteConfig.websiteName} &middot; Order Tracker
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0D1438] [text-wrap:balance]">
              Track Your Order Status
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#4A5275] leading-relaxed">
              Enter your Request ID and the Mobile Number you used during
              checkout to check your live manual payment verification and setup
              progress.
            </p>
          </div>

          {/* Search Form Card */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-3xl bg-white border border-[#F2D7E6] p-5 sm:p-7 shadow-[0_18px_42px_-24px_rgba(13,20,56,0.16)] space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="track-request-id"
                  className="block text-sm font-bold text-[#0D1438] mb-1.5"
                >
                  Order Request ID <span className="text-[#E60067]">*</span>
                </label>
                <input
                  id="track-request-id"
                  type="text"
                  placeholder="e.g., AB-261129-7K4M2"
                  value={requestId}
                  onChange={(e) => {
                    setRequestId(e.target.value.toUpperCase());
                    if (fieldError) setFieldError(null);
                  }}
                  className="w-full rounded-xl border border-[#E5CEDC] bg-white px-4 py-3 text-base sm:text-sm font-mono uppercase text-[#0D1438] placeholder:font-sans placeholder:normal-case placeholder:text-[#8E95B3] focus:border-[#E60067] focus:outline-none focus:ring-2 focus:ring-[#E60067]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="track-phone"
                  className="block text-sm font-bold text-[#0D1438] mb-1.5"
                >
                  Registered Mobile Number{' '}
                  <span className="text-[#E60067]">*</span>
                </label>
                <input
                  id="track-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="01XXXXXXXXX"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (fieldError) setFieldError(null);
                  }}
                  className="w-full rounded-xl border border-[#E5CEDC] bg-white px-4 py-3 text-base sm:text-sm tabular-nums text-[#0D1438] placeholder:text-[#8E95B3] focus:border-[#E60067] focus:outline-none focus:ring-2 focus:ring-[#E60067]/15"
                />
              </div>
            </div>

            {fieldError && (
              <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-semibold text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{fieldError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="flex items-center gap-1.5 text-xs text-[#646B8E]">
                <ShieldCheck
                  className="w-4 h-4 text-[#E60067] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Both Request ID and Phone Number must match to protect your
                  privacy.
                </span>
              </p>

              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-7 py-3.5 text-sm font-bold text-white glow-pink transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-65 cursor-pointer whitespace-nowrap shrink-0"
              >
                {searching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Checking Status...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Track Order</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Lookup Error */}
          {lookupError && (
            <div className="flex items-start gap-3 rounded-2xl bg-red-50 border border-red-200 p-5 text-sm text-red-800">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Could not retrieve order status</p>
                <p className="mt-1 text-xs sm:text-sm">{lookupError}</p>
              </div>
            </div>
          )}

          {/* Not Found State */}
          {notFound && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-white border border-[#F2D7E6] p-7 text-center space-y-3"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF2F8] text-[#E60067]">
                <Search className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#0D1438]">
                No Matching Order Found
              </h2>
              <p className="max-w-md mx-auto text-sm text-[#5A6285] leading-relaxed">
                We could not find an order matching that exact Request ID and
                Mobile Number. Please double-check both fields (for example,
                your 11-digit mobile number starting with 01).
              </p>
            </motion.div>
          )}

          {/* Matched Order Result */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden rounded-3xl bg-white border border-[#F2D5E5] shadow-[0_22px_54px_-24px_rgba(13,20,56,0.18)]"
            >
              {/* Navy Status Header */}
              <div className="navy-card-gradient px-6 py-6 sm:px-8 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#FF7AB6]">
                      Order Request ID
                    </p>
                    <div className="mt-1 flex items-center gap-2.5 flex-wrap">
                      <h2 className="font-display text-2xl font-extrabold tracking-tight tabular-nums">
                        {result.requestId}
                      </h2>
                      <button
                        type="button"
                        onClick={handleCopyId}
                        className="inline-flex items-center gap-1 rounded-full bg-white/12 hover:bg-white/20 px-3 py-1 text-xs font-bold text-white transition-colors cursor-pointer"
                      >
                        {copiedId ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <PaymentStatusBadge status={result.paymentStatus} />
                    <OrderStatusBadge status={result.orderStatus} />
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {/* Summary Metadata */}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#FFF9FC] border border-[#F3DCE9] p-4 sm:p-5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-[#646B8E]">
                      Selected Package
                    </dt>
                    <dd className="mt-0.5 font-display text-base font-bold text-[#0D1438] flex items-center gap-1.5">
                      <Package
                        className="w-4 h-4 text-[#E60067] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{result.packageName}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#646B8E]">
                      Order Amount &amp; Method
                    </dt>
                    <dd className="mt-0.5 font-bold text-[#0D1438] tabular-nums">
                      <span className="text-[#E60067]">
                        {formatBdt(result.payableAmount)}
                      </span>{' '}
                      &middot; {result.paymentMethodName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#646B8E]">
                      Submission Date
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#0D1438] tabular-nums">
                      {result.createdAt.toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#646B8E]">
                      Last Status Update
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#0D1438] tabular-nums">
                      {result.updatedAt.toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </dd>
                  </div>
                </dl>

                {/* Status Timeline or Rejected Notice */}
                {isRejected ? (
                  <div className="flex items-start gap-3.5 rounded-2xl bg-red-50 border border-red-200 p-5 text-red-900">
                    <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-base font-bold">
                        {result.orderStatus === 'Payment Rejected' ||
                        result.paymentStatus === 'Payment Rejected'
                          ? 'Manual Payment Could Not Be Verified'
                          : 'Order Rejected'}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-red-800 leading-relaxed">
                        Our verification team could not confirm the submitted
                        payment details for this request. Please contact our
                        support team via WhatsApp with your Request ID and
                        payment receipt for assistance.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0D1438] mb-4">
                      Order Progress
                    </h3>
                    <ol className="space-y-4">
                      {PROGRESS_STEPS.map((step, idx) => {
                        const completed = idx <= stepIndex;
                        const active = idx === stepIndex;
                        return (
                          <li
                            key={step.key}
                            className="flex items-start gap-3.5"
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-colors mt-0.5 ${
                                completed
                                  ? 'border-[#E60067] bg-[#E60067] text-white'
                                  : 'border-[#E0CAD7] bg-white text-[#8E95B3]'
                              }`}
                            >
                              {completed ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                idx + 1
                              )}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`font-display text-sm font-bold ${
                                  completed
                                    ? 'text-[#0D1438]'
                                    : 'text-[#7A81A3]'
                                }`}
                              >
                                {step.label}
                                {active && (
                                  <span className="ml-2 text-xs font-bold text-[#E60067]">
                                    &middot; Current Stage
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-[#5E6588] mt-0.5 leading-relaxed">
                                {step.description}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}

                {/* Delivery Notice */}
                {deliveryNotice.enabled && !isRejected && (
                  <div className="flex items-start gap-3 rounded-2xl bg-[#FFF5FA] border border-[#F2D1E3] p-4 sm:p-5">
                    <Clock
                      className="w-5 h-5 text-[#E60067] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="text-xs sm:text-sm text-[#2A3154] leading-relaxed">
                      <p className="font-bold text-[#0D1438]">
                        {deliveryNotice.title} &middot;{' '}
                        <span className="text-[#C20058]">
                          {deliveryNotice.estimatedTime}
                        </span>
                      </p>
                      <p className="mt-1">{deliveryNotice.description}</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Secondary CTA */}
          <div className="text-center pt-2">
            <p className="text-xs sm:text-sm text-[#5E6588] mb-3">
              Looking to launch a new SMM Panel App + Website?
            </p>
            <button
              type="button"
              onClick={onStartOrder}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E7CEDC] bg-white hover:border-[#E60067] hover:text-[#E60067] px-5 py-2.5 text-sm font-bold text-[#0D1438] transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-[#E60067]" />
              <span>Place a New Order</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
