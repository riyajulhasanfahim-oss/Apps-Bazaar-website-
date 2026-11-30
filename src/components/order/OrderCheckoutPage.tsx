import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandLogo } from '../BrandLogo';
import {
  OLD_PRICE_FORMATTED,
  PAYMENT_METHODS,
  PaymentMethodId,
  formatBdt,
} from '../../data/orderConfig';
import {
  OrderFormValues,
  OrderValidationErrors,
  SubmittedOrderRecord,
  normalizePhoneForLookup,
  submitOrderRequest,
  validateOrderForm,
} from '../../services/orderService';
import { useStorefrontConfig } from '../../context/StorefrontConfigContext';
import { PaymentMethodBadge } from './PaymentMethodIcons';
import { OrderSuccessView } from './OrderSuccessView';

interface OrderCheckoutPageProps {
  initialPackageId?: string;
  onBackHome: () => void;
  onTrackOrder?: (requestId: string) => void;
}

const DRAFT_STORAGE_KEY = 'ab_checkout_draft_v1';
const LAST_ORDER_STORAGE_KEY = 'ab_last_submitted_order_v1';
const RECENT_SUBMISSIONS_KEY = 'ab_recent_submissions_v1';

function readSessionJson<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeSessionJson(key: string, value: unknown): void {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function removeSessionKey(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

const INITIAL_FORM_VALUES = (
  packageId: string,
  defaultPaymentMethod: PaymentMethodId | '' = 'bkash'
): OrderFormValues => ({
  packageId,
  fullName: '',
  mobileNumber: '',
  whatsappNumber: '',
  imoNumber: '',
  paymentMethod: defaultPaymentMethod,
  senderMobileNumber: '',
  transactionId: '',
  screenshotFileName: null,
  screenshotFileSize: null,
});

export const OrderCheckoutPage: React.FC<OrderCheckoutPageProps> = ({
  initialPackageId,
  onBackHome,
  onTrackOrder,
}) => {
  const {
    websiteConfig,
    packages,
    featuredPackage,
    enabledPaymentMethods,
    deliveryNotice,
  } = useStorefrontConfig();

  const resolvedDefaultPackageId =
    initialPackageId && packages.some((p) => p.id === initialPackageId)
      ? initialPackageId
      : featuredPackage.id;

  const defaultMethodId: PaymentMethodId | '' =
    enabledPaymentMethods[0]?.id ?? 'bkash';

  const [formValues, setFormValues] = useState<OrderFormValues>(() => {
    const saved = readSessionJson<Partial<OrderFormValues>>(DRAFT_STORAGE_KEY);
    if (saved) {
      return {
        ...INITIAL_FORM_VALUES(resolvedDefaultPackageId, defaultMethodId),
        ...saved,
        packageId: initialPackageId
          ? resolvedDefaultPackageId
          : saved.packageId || resolvedDefaultPackageId,
        paymentMethod: saved.paymentMethod || defaultMethodId,
        screenshotFileName: null,
        screenshotFileSize: null,
      };
    }
    return INITIAL_FORM_VALUES(resolvedDefaultPackageId, defaultMethodId);
  });
  const [sameAsMobile, setSameAsMobile] = useState(false);
  const [errors, setErrors] = useState<OrderValidationErrors>({});
  const [copiedPaymentNumber, setCopiedPaymentNumber] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [duplicateRequestId, setDuplicateRequestId] = useState<string | null>(
    null
  );
  const [submittedOrder, setSubmittedOrder] =
    useState<SubmittedOrderRecord | null>(() =>
      readSessionJson<SubmittedOrderRecord>(LAST_ORDER_STORAGE_KEY)
    );

  const submittingLockRef = useRef(false);

  // Persist checkout draft in sessionStorage so accidental refreshes preserve input
  useEffect(() => {
    if (submittedOrder) return;
    writeSessionJson(DRAFT_STORAGE_KEY, {
      packageId: formValues.packageId,
      fullName: formValues.fullName,
      mobileNumber: formValues.mobileNumber,
      whatsappNumber: formValues.whatsappNumber,
      imoNumber: formValues.imoNumber,
      paymentMethod: formValues.paymentMethod,
      senderMobileNumber: formValues.senderMobileNumber,
      transactionId: formValues.transactionId,
    });
  }, [formValues, submittedOrder]);

  // Keep selected package synced with active storefront package
  useEffect(() => {
    setFormValues((prev) => {
      if (packages.some((p) => p.id === prev.packageId)) return prev;
      return { ...prev, packageId: featuredPackage.id };
    });
  }, [packages, featuredPackage.id]);

  // Keep selected payment method valid if admin toggles providers
  useEffect(() => {
    setFormValues((prev) => {
      if (
        prev.paymentMethod &&
        enabledPaymentMethods.some((m) => m.id === prev.paymentMethod)
      ) {
        return prev;
      }
      return { ...prev, paymentMethod: enabledPaymentMethods[0]?.id ?? '' };
    });
  }, [enabledPaymentMethods]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [submittedOrder]);

  const selectedPackage =
    packages.find((pkg) => pkg.id === formValues.packageId) ?? packages[0];

  const selectedMethodSetting = enabledPaymentMethods.find(
    (m) => m.id === formValues.paymentMethod
  );
  const selectedPaymentMeta = PAYMENT_METHODS.find(
    (m) => m.id === formValues.paymentMethod
  );

  const getActivePaymentNumber = (methodId: PaymentMethodId): string => {
    const live = enabledPaymentMethods.find((m) => m.id === methodId);
    if (live?.number) return live.number;
    return PAYMENT_METHODS.find((m) => m.id === methodId)?.demoNumber ?? '';
  };

  const clearFieldError = (field: keyof OrderValidationErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFieldChange = (
    field: keyof OrderFormValues,
    value: string
  ) => {
    setFormValues((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'mobileNumber' && sameAsMobile) {
        updated.whatsappNumber = value;
      }
      return updated;
    });
    if (field === 'mobileNumber' && sameAsMobile) {
      clearFieldError('whatsappNumber');
    }
    if (field in errors) {
      clearFieldError(field as keyof OrderValidationErrors);
    }
  };

  const handleToggleSameAsMobile = (checked: boolean) => {
    setSameAsMobile(checked);
    if (checked) {
      setFormValues((prev) => ({
        ...prev,
        whatsappNumber: prev.mobileNumber,
      }));
      clearFieldError('whatsappNumber');
    }
  };

  const handleSelectPaymentMethod = (methodId: PaymentMethodId) => {
    setFormValues((prev) => ({ ...prev, paymentMethod: methodId }));
    setCopiedPaymentNumber(false);
    clearFieldError('paymentMethod');
  };

  const handleCopyPaymentNumber = async () => {
    if (!selectedMethodSetting) return;
    try {
      await navigator.clipboard.writeText(
        getActivePaymentNumber(selectedMethodSetting.id)
      );
      setCopiedPaymentNumber(true);
      setTimeout(() => setCopiedPaymentNumber(false), 2000);
    } catch {
      setCopiedPaymentNumber(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingLockRef.current || isSubmitting) return;

    setSubmitError(null);
    setDuplicateRequestId(null);
    const validationErrors = validateOrderForm(
      formValues,
      packages.map((p) => p.id)
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrorKey = Object.keys(validationErrors)[0];
      const targetEl = document.getElementById(`field-${firstErrorKey}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const submissionFingerprint = `${formValues.packageId}|${normalizePhoneForLookup(
      formValues.mobileNumber
    )}|${formValues.transactionId.trim().toUpperCase()}`;
    const recentMap =
      readSessionJson<Record<string, string>>(RECENT_SUBMISSIONS_KEY) ?? {};
    if (recentMap[submissionFingerprint]) {
      const existingReqId = recentMap[submissionFingerprint];
      setDuplicateRequestId(existingReqId);
      setSubmitError(
        `Already submitted under Request ID ${existingReqId}.`
      );
      return;
    }

    submittingLockRef.current = true;
    setIsSubmitting(true);

    try {
      const resolvedDestination = selectedMethodSetting
        ? getActivePaymentNumber(selectedMethodSetting.id)
        : undefined;
      const createdOrder = await submitOrderRequest(formValues, {
        destinationNumber: resolvedDestination,
        selectedPackage: {
          id: selectedPackage.id,
          name: selectedPackage.name,
          priceAmount: selectedPackage.priceAmount,
        },
      });
      recentMap[submissionFingerprint] = createdOrder.requestId;
      writeSessionJson(RECENT_SUBMISSIONS_KEY, recentMap);
      writeSessionJson(LAST_ORDER_STORAGE_KEY, createdOrder);
      removeSessionKey(DRAFT_STORAGE_KEY);
      setSubmittedOrder(createdOrder);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not submit your request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
      submittingLockRef.current = false;
    }
  };

  const handleStartNewOrder = () => {
    removeSessionKey(LAST_ORDER_STORAGE_KEY);
    removeSessionKey(DRAFT_STORAGE_KEY);
    setFormValues(INITIAL_FORM_VALUES(featuredPackage.id, defaultMethodId));
    setSameAsMobile(false);
    setErrors({});
    setSubmitError(null);
    setDuplicateRequestId(null);
    setSubmittedOrder(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FC] text-[#0D1438]">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#F3D7E6]">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4">
          <button
            type="button"
            onClick={onBackHome}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E60067] rounded-lg min-w-0"
            aria-label={`Return to ${websiteConfig.websiteName} homepage`}
          >
            <BrandLogo
              variant="light"
              size="sm"
              websiteName={websiteConfig.websiteName}
              logoUrl={websiteConfig.logoUrl}
            />
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-[#EED0E2] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0D1438] hover:border-[#E60067] hover:text-[#E60067] active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>
        </div>
      </header>

      <main className="flex-1 py-4 sm:py-8">
        <div className="mx-auto max-w-2xl px-4">
          {submittedOrder ? (
            <OrderSuccessView
              order={submittedOrder}
              onBackHome={onBackHome}
              onNewOrder={handleStartNewOrder}
              onTrackOrder={onTrackOrder}
            />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Compact Package & Price Header Strip */}
              <div className="rounded-2xl navy-card-gradient px-4 py-4 sm:px-5 sm:py-4 text-white shadow-[0_14px_34px_-18px_rgba(13,20,56,0.55)]">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF7AB6]">
                      Order Request
                    </p>
                    <h1 className="font-display text-base sm:text-lg font-extrabold leading-snug truncate">
                      {selectedPackage.name}
                    </h1>
                    <p className="text-[11px] text-white/75 mt-0.5">
                      One-time payment &middot; App + Website
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-white/55 line-through tabular-nums">
                      {OLD_PRICE_FORMATTED}
                    </p>
                    <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#FFC700] tabular-nums leading-none">
                      {formatBdt(selectedPackage.priceAmount)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Section 1: Customer Details */}
              <section className="rounded-2xl bg-white border border-[#F2D7E6] p-4 sm:p-5 shadow-[0_10px_28px_-22px_rgba(13,20,56,0.16)]">
                <h2 className="font-display text-sm sm:text-base font-extrabold text-[#0D1438] mb-3.5">
                  1. Your Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Full Name */}
                  <div id="field-fullName" className="sm:col-span-2">
                    <label
                      htmlFor="input-fullName"
                      className="block text-xs font-bold text-[#0D1438] mb-1"
                    >
                      Full Name <span className="text-[#E60067]">*</span>
                    </label>
                    <input
                      id="input-fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      value={formValues.fullName}
                      onChange={(e) =>
                        handleFieldChange('fullName', e.target.value)
                      }
                      aria-invalid={Boolean(errors.fullName)}
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0D1438] placeholder:text-[#9AA1BC] transition-colors focus:outline-none focus:ring-2 ${
                        errors.fullName
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-[#E5CEDC] focus:border-[#E60067] focus:ring-[#E60067]/15'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs font-semibold text-[#DC2626]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Mobile Number */}
                  <div id="field-mobileNumber">
                    <label
                      htmlFor="input-mobileNumber"
                      className="block text-xs font-bold text-[#0D1438] mb-1"
                    >
                      Mobile Number <span className="text-[#E60067]">*</span>
                    </label>
                    <input
                      id="input-mobileNumber"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="01XXXXXXXXX"
                      value={formValues.mobileNumber}
                      onChange={(e) =>
                        handleFieldChange('mobileNumber', e.target.value)
                      }
                      aria-invalid={Boolean(errors.mobileNumber)}
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0D1438] placeholder:text-[#9AA1BC] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                        errors.mobileNumber
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-[#E5CEDC] focus:border-[#E60067] focus:ring-[#E60067]/15'
                      }`}
                    />
                    {errors.mobileNumber && (
                      <p className="mt-1 text-xs font-semibold text-[#DC2626]">
                        {errors.mobileNumber}
                      </p>
                    )}
                  </div>

                  {/* WhatsApp Number */}
                  <div id="field-whatsappNumber">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label
                        htmlFor="input-whatsappNumber"
                        className="block text-xs font-bold text-[#0D1438]"
                      >
                        WhatsApp <span className="text-[#E60067]">*</span>
                      </label>
                      <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5E6588] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={sameAsMobile}
                          onChange={(e) =>
                            handleToggleSameAsMobile(e.target.checked)
                          }
                          className="h-3.5 w-3.5 rounded accent-[#E60067]"
                        />
                        <span>Same</span>
                      </label>
                    </div>
                    <input
                      id="input-whatsappNumber"
                      type="tel"
                      inputMode="tel"
                      placeholder="01XXXXXXXXX"
                      value={formValues.whatsappNumber}
                      onChange={(e) => {
                        if (sameAsMobile) setSameAsMobile(false);
                        handleFieldChange('whatsappNumber', e.target.value);
                      }}
                      aria-invalid={Boolean(errors.whatsappNumber)}
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0D1438] placeholder:text-[#9AA1BC] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                        errors.whatsappNumber
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-[#E5CEDC] focus:border-[#E60067] focus:ring-[#E60067]/15'
                      }`}
                    />
                    {errors.whatsappNumber && (
                      <p className="mt-1 text-xs font-semibold text-[#DC2626]">
                        {errors.whatsappNumber}
                      </p>
                    )}
                  </div>

                  {/* Optional IMO Number */}
                  <div id="field-imoNumber" className="sm:col-span-2">
                    <label
                      htmlFor="input-imoNumber"
                      className="block text-xs font-bold text-[#0D1438] mb-1"
                    >
                      IMO Number{' '}
                      <span className="font-normal text-[#7A81A3]">
                        (Optional)
                      </span>
                    </label>
                    <input
                      id="input-imoNumber"
                      type="tel"
                      inputMode="tel"
                      placeholder="01XXXXXXXXX"
                      value={formValues.imoNumber}
                      onChange={(e) =>
                        handleFieldChange('imoNumber', e.target.value)
                      }
                      aria-invalid={Boolean(errors.imoNumber)}
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0D1438] placeholder:text-[#9AA1BC] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                        errors.imoNumber
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-[#E5CEDC] focus:border-[#E60067] focus:ring-[#E60067]/15'
                      }`}
                    />
                    {errors.imoNumber && (
                      <p className="mt-1 text-xs font-semibold text-[#DC2626]">
                        {errors.imoNumber}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Section 2: Payment & Transaction ID */}
              <section
                id="field-paymentMethod"
                className="rounded-2xl bg-white border border-[#F2D7E6] p-4 sm:p-5 shadow-[0_10px_28px_-22px_rgba(13,20,56,0.16)] space-y-4"
              >
                <h2 className="font-display text-sm sm:text-base font-extrabold text-[#0D1438]">
                  2. Payment &amp; TrxID
                </h2>

                {enabledPaymentMethods.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                    Payment methods are temporarily unavailable.
                  </div>
                ) : (
                  <div
                    className="grid grid-cols-4 gap-2"
                    role="radiogroup"
                    aria-label="Manual payment methods"
                  >
                    {enabledPaymentMethods.map((method) => {
                      const isSelected =
                        formValues.paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleSelectPaymentMethod(method.id)}
                          className={`relative flex flex-col items-center justify-center rounded-xl border py-2.5 px-1.5 text-center transition-all duration-150 cursor-pointer active:scale-[0.97] ${
                            isSelected
                              ? 'bg-[#FFF5FA] border-[#E60067] ring-2 ring-[#E60067]/15'
                              : 'bg-white border-[#EFE0E9] hover:border-[#E60067]/45'
                          }`}
                        >
                          {isSelected && (
                            <span
                              className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#E60067] text-white"
                              aria-hidden="true"
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                          <PaymentMethodBadge method={method.id} size="sm" />
                          <span className="mt-1.5 font-display text-xs font-extrabold text-[#0D1438]">
                            {method.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {errors.paymentMethod && (
                  <p className="text-xs font-semibold text-[#DC2626]">
                    {errors.paymentMethod}
                  </p>
                )}

                {/* Compact Payment Number & Copy Card */}
                <AnimatePresence mode="wait">
                  {selectedMethodSetting && selectedPaymentMeta && (
                    <motion.div
                      key={selectedMethodSetting.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="rounded-xl border p-3.5 space-y-2.5"
                      style={{
                        backgroundColor: selectedPaymentMeta.brandBgSoft,
                        borderColor: selectedPaymentMeta.brandBorder,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#5E6588]">
                            {selectedMethodSetting.name} &middot;{' '}
                            {selectedMethodSetting.accountType ||
                              'Personal · Send Money'}
                          </p>
                          <p className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438] tracking-tight tabular-nums leading-tight mt-0.5">
                            {getActivePaymentNumber(selectedMethodSetting.id)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleCopyPaymentNumber}
                          className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0D1438] hover:bg-[#1B2559] active:scale-95 px-3.5 py-2 text-xs font-bold text-white transition-all cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {copiedPaymentNumber ? (
                            <>
                              <Check
                                className="w-3.5 h-3.5 text-[#4ADE80]"
                                aria-hidden="true"
                              />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-xs font-medium text-[#2A3154] bg-white/85 rounded-lg px-3 py-2 border border-black/6">
                        Send Money{' '}
                        <strong className="font-extrabold text-[#E60067] tabular-nums">
                          {formatBdt(selectedPackage.priceAmount)}
                        </strong>{' '}
                        to this number, then enter your Sender Number &amp;
                        TrxID below.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Sender Number + TrxID Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div id="field-senderMobileNumber">
                    <label
                      htmlFor="input-senderMobile"
                      className="block text-xs font-bold text-[#0D1438] mb-1"
                    >
                      Sender Number <span className="text-[#E60067]">*</span>
                    </label>
                    <input
                      id="input-senderMobile"
                      type="tel"
                      inputMode="tel"
                      placeholder="01XXXXXXXXX"
                      value={formValues.senderMobileNumber}
                      onChange={(e) =>
                        handleFieldChange('senderMobileNumber', e.target.value)
                      }
                      aria-invalid={Boolean(errors.senderMobileNumber)}
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0D1438] placeholder:text-[#9AA1BC] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                        errors.senderMobileNumber
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-[#E5CEDC] focus:border-[#E60067] focus:ring-[#E60067]/15'
                      }`}
                    />
                    {errors.senderMobileNumber && (
                      <p className="mt-1 text-xs font-semibold text-[#DC2626]">
                        {errors.senderMobileNumber}
                      </p>
                    )}
                  </div>

                  <div id="field-transactionId">
                    <label
                      htmlFor="input-transactionId"
                      className="block text-xs font-bold text-[#0D1438] mb-1"
                    >
                      Transaction ID (TrxID){' '}
                      <span className="text-[#E60067]">*</span>
                    </label>
                    <input
                      id="input-transactionId"
                      type="text"
                      placeholder="e.g., 9K4M8P2X1Q"
                      value={formValues.transactionId}
                      onChange={(e) =>
                        handleFieldChange('transactionId', e.target.value)
                      }
                      aria-invalid={Boolean(errors.transactionId)}
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm font-mono text-[#0D1438] placeholder:font-sans placeholder:text-[#9AA1BC] uppercase transition-colors focus:outline-none focus:ring-2 ${
                        errors.transactionId
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                          : 'border-[#E5CEDC] focus:border-[#E60067] focus:ring-[#E60067]/15'
                      }`}
                    />
                    {errors.transactionId && (
                      <p className="mt-1 text-xs font-semibold text-[#DC2626]">
                        {errors.transactionId}
                      </p>
                    )}
                  </div>
                </div>

                {submitError && (
                  <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs sm:text-sm font-medium text-[#B91C1C] space-y-2">
                    <p>{submitError}</p>
                    {duplicateRequestId && onTrackOrder && (
                      <button
                        type="button"
                        onClick={() => onTrackOrder(duplicateRequestId)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0D1438] hover:bg-[#1B2559] px-3.5 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
                      >
                        <span>Track {duplicateRequestId}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* Primary Submit CTA */}
                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-6 py-3.5 text-base font-bold text-white glow-pink transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="w-5 h-5 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          Confirm Order &mdash;{' '}
                          {formatBdt(selectedPackage.priceAmount)}
                        </span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>

                  <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#646B8E]">
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-[#E60067] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Manual verification
                      {deliveryNotice.enabled && deliveryNotice.estimatedTime
                        ? ` · Delivery in ${deliveryNotice.estimatedTime}`
                        : ''}
                    </span>
                  </p>
                </div>
              </section>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
