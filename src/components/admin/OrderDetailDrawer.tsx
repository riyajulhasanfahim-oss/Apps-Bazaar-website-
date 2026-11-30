import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileImage,
  History,
  Loader2,
  MessageSquareText,
  Phone,
  Save,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { formatBdt } from '../../data/orderConfig';
import {
  ALL_ORDER_STATUSES,
  FirestoreOrderRecord,
  OrderStatus,
  PaymentStatus,
  formatWhatsAppUrl,
  updateOrderByAdmin,
} from '../../services/orderService';
import {
  AuditLogRecord,
  subscribeOrderAuditLogs,
} from '../../services/auditLogService';
import {
  DEFAULT_DELIVERY_NOTICE,
  DEFAULT_MESSAGE_TEMPLATES,
  DeliveryNoticeConfig,
  MessageTemplatesConfig,
  renderMessageTemplate,
} from '../../services/siteConfigService';
import { PaymentMethodBadge } from '../order/PaymentMethodIcons';
import { WhatsAppIcon } from '../SocialIcons';
import { OrderStatusBadge, PaymentStatusBadge } from './StatusBadge';

type TemplateKey =
  | 'orderConfirmation'
  | 'paymentConfirmation'
  | 'orderProcessing'
  | 'orderCompleted';

const TEMPLATE_OPTIONS: { key: TemplateKey; label: string }[] = [
  { key: 'orderConfirmation', label: 'Order Confirmation' },
  { key: 'paymentConfirmation', label: 'Payment Confirmation' },
  { key: 'orderProcessing', label: 'Order Processing' },
  { key: 'orderCompleted', label: 'Order Completed' },
];

interface OrderDetailDrawerProps {
  order: FirestoreOrderRecord | null;
  adminUser: User;
  messageTemplates?: MessageTemplatesConfig;
  deliveryNotice?: DeliveryNoticeConfig;
  onClose: () => void;
}

export const OrderDetailDrawer: React.FC<OrderDetailDrawerProps> = ({
  order,
  adminUser,
  messageTemplates = DEFAULT_MESSAGE_TEMPLATES,
  deliveryNotice = DEFAULT_DELIVERY_NOTICE,
  onClose,
}) => {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    'Payment Verification Pending'
  );
  const [orderStatus, setOrderStatus] = useState<OrderStatus>(
    'Payment Verification Pending'
  );
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeTemplate, setActiveTemplate] =
    useState<TemplateKey>('orderConfirmation');
  const [messageDraft, setMessageDraft] = useState('');
  const [orderAuditLogs, setOrderAuditLogs] = useState<AuditLogRecord[]>([]);

  const interpolatedTemplates = useMemo(() => {
    if (!order) {
      return {
        orderConfirmation: '',
        paymentConfirmation: '',
        orderProcessing: '',
        orderCompleted: '',
      };
    }
    const vars = {
      customerName: order.customerName,
      requestId: order.requestId,
      packageName: order.packageName,
      amount: formatBdt(order.payableAmount),
      paymentMethod: order.paymentMethodName,
      estimatedTime: deliveryNotice.estimatedTime || '2–3 hours',
    };
    return {
      orderConfirmation: renderMessageTemplate(
        messageTemplates.orderConfirmation,
        vars
      ),
      paymentConfirmation: renderMessageTemplate(
        messageTemplates.paymentConfirmation,
        vars
      ),
      orderProcessing: renderMessageTemplate(
        messageTemplates.orderProcessing,
        vars
      ),
      orderCompleted: renderMessageTemplate(
        messageTemplates.orderCompleted,
        vars
      ),
    };
  }, [order, messageTemplates, deliveryNotice.estimatedTime]);

  useEffect(() => {
    if (!order) return;
    setPaymentStatus(order.paymentStatus);
    setOrderStatus(order.orderStatus);
    setAdminNotes(order.adminNotes);
    setSaveFeedback(null);
    setSaveError(null);

    const suggested: TemplateKey =
      order.orderStatus === 'Completed'
        ? 'orderCompleted'
        : order.orderStatus === 'Processing'
          ? 'orderProcessing'
          : order.paymentStatus === 'Verified' || order.orderStatus === 'Paid'
            ? 'paymentConfirmation'
            : 'orderConfirmation';
    setActiveTemplate(suggested);
    setMessageDraft(interpolatedTemplates[suggested]);
  }, [order, interpolatedTemplates]);

  useEffect(() => {
    if (!order) {
      setOrderAuditLogs([]);
      return;
    }
    const unsub = subscribeOrderAuditLogs(order.requestId, setOrderAuditLogs);
    return () => unsub();
  }, [order?.requestId]);

  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const handleCopy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
    }
  };

  const persistUpdate = async (
    nextPaymentStatus: PaymentStatus,
    nextOrderStatus: OrderStatus,
    nextNotes: string,
    successMessage: string
  ) => {
    if (saving) return;
    setSaving(true);
    setSaveFeedback(null);
    setSaveError(null);
    try {
      await updateOrderByAdmin(
        order.id,
        {
          paymentStatus: nextPaymentStatus,
          orderStatus: nextOrderStatus,
          adminNotes: nextNotes,
        },
        adminUser,
        order
      );
      setPaymentStatus(nextPaymentStatus);
      setOrderStatus(nextOrderStatus);
      setSaveFeedback(successMessage);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? 'Could not update order in Firestore. Check permissions and try again.'
          : 'Update failed.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaymentVerified = () => {
    const nextOrderStatus: OrderStatus =
      orderStatus === 'Payment Verification Pending' ||
      orderStatus === 'Payment Rejected'
        ? 'Paid'
        : orderStatus;
    void persistUpdate(
      'Verified',
      nextOrderStatus,
      adminNotes,
      'Payment marked as Verified and order updated.'
    );
  };

  const handleMarkPaymentRejected = () => {
    void persistUpdate(
      'Payment Rejected',
      'Payment Rejected',
      adminNotes,
      'Payment marked as Rejected.'
    );
  };

  const handleSaveManualChanges = (e: React.FormEvent) => {
    e.preventDefault();
    void persistUpdate(
      paymentStatus,
      orderStatus,
      adminNotes,
      'Order status and internal notes saved to Firestore.'
    );
  };

  const whatsappUrl = formatWhatsAppUrl(
    order.whatsappNumber,
    `Hello ${order.customerName}, regarding your Apps Bazaar order (${order.requestId} — ${order.packageName}).`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#080D26]/65 backdrop-blur-xs"
        aria-hidden="true"
      />

      {/* Drawer Content */}
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-[#FFF9FC] shadow-2xl border-l border-[#EFE0E9]">
        {/* Drawer Header */}
        <div className="navy-card-gradient px-5 py-4 sm:px-6 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#FF7AB6]">
              Order Details &amp; Manual Payment Verification
            </p>
            <h2
              id="order-detail-title"
              className="mt-0.5 font-display text-lg sm:text-xl font-extrabold truncate tabular-nums"
            >
              {order.requestId} &middot; {order.customerName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            aria-label="Close order details"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Status Overview Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-[#EFE0E9] p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <PaymentStatusBadge status={order.paymentStatus} />
              <OrderStatusBadge status={order.orderStatus} />
            </div>
            <p className="text-xs text-[#646B8E] tabular-nums">
              Submitted {order.createdAt.toLocaleString()}
            </p>
          </div>

          {/* Customer Contact & Direct Communication */}
          <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F5E6EE]">
              <h3 className="font-display text-sm font-bold text-[#0D1438]">
                Customer Information &amp; Communication
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] px-3.5 py-2 text-xs font-bold text-white transition-colors whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  <span>WhatsApp Chat</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('mobile', order.mobileNumber)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5CEDC] bg-white hover:border-[#E60067] px-3.5 py-2 text-xs font-bold text-[#0D1438] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedField === 'mobile' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Phone Copied</span>
                    </>
                  ) : (
                    <>
                      <Phone className="w-3.5 h-3.5 text-[#E60067]" />
                      <span>Copy Phone</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#646B8E]">Full Name</dt>
                <dd className="font-bold text-[#0D1438] mt-0.5">
                  {order.customerName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B8E]">Selected Package</dt>
                <dd className="font-bold text-[#0D1438] mt-0.5">
                  {order.packageName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B8E]">Mobile Number</dt>
                <dd className="font-semibold text-[#0D1438] tabular-nums mt-0.5">
                  {order.mobileNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B8E]">WhatsApp Number</dt>
                <dd className="flex items-center gap-2 font-semibold text-[#0D1438] tabular-nums mt-0.5">
                  <span>{order.whatsappNumber}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('whatsapp', order.whatsappNumber)}
                    className="text-xs font-bold text-[#E60067] hover:underline cursor-pointer"
                  >
                    {copiedField === 'whatsapp' ? 'Copied' : 'Copy'}
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B8E]">IMO Number</dt>
                <dd className="flex items-center gap-2 font-semibold text-[#0D1438] tabular-nums mt-0.5">
                  <span>{order.imoNumber || 'Not provided'}</span>
                  {order.imoNumber && (
                    <button
                      type="button"
                      onClick={() => handleCopy('imo', order.imoNumber)}
                      className="text-xs font-bold text-[#E60067] hover:underline cursor-pointer"
                    >
                      {copiedField === 'imo' ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B8E]">Payable Amount</dt>
                <dd className="font-display text-lg font-extrabold text-[#E60067] tabular-nums mt-0.5">
                  {formatBdt(order.payableAmount)}
                </dd>
              </div>
            </dl>

            {/* Quick-Use Communication Templates */}
            <div className="pt-4 border-t border-[#F5E6EE] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#0D1438] flex items-center gap-1.5">
                  <MessageSquareText
                    className="w-3.5 h-3.5 text-[#E60067]"
                    aria-hidden="true"
                  />
                  <span>Quick Message Templates</span>
                </p>
                <span className="text-[11px] text-[#646B8E]">
                  Auto-filled for {order.requestId}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TEMPLATE_OPTIONS.map((tpl) => {
                  const selected = activeTemplate === tpl.key;
                  return (
                    <button
                      key={tpl.key}
                      type="button"
                      onClick={() => {
                        setActiveTemplate(tpl.key);
                        setMessageDraft(interpolatedTemplates[tpl.key]);
                      }}
                      className={`rounded-xl border px-2.5 py-2 text-[11px] font-bold transition-colors cursor-pointer text-left leading-tight ${
                        selected
                          ? 'border-[#E60067] bg-[#FFF0F6] text-[#C80059]'
                          : 'border-[#E5CEDC] bg-white text-[#4A5275] hover:border-[#E60067]/60'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={3}
                value={messageDraft}
                onChange={(e) => setMessageDraft(e.target.value)}
                aria-label="Customer message preview"
                className="w-full rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] px-3.5 py-2.5 text-xs sm:text-sm text-[#0D1438] leading-relaxed focus:border-[#E60067] focus:bg-white focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={formatWhatsAppUrl(order.whatsappNumber, messageDraft)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] px-4 py-2 text-xs font-bold text-white transition-colors"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  <span>Send Template via WhatsApp</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy('template-msg', messageDraft)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5CEDC] bg-white hover:border-[#E60067] px-4 py-2 text-xs font-bold text-[#0D1438] transition-colors cursor-pointer"
                >
                  {copiedField === 'template-msg' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Message Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#E60067]" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Payment Details & Screenshot Verification */}
          <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#F5E6EE]">
              <h3 className="font-display text-sm font-bold text-[#0D1438]">
                Manual Payment Proof
              </h3>
              <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0D1438]">
                <PaymentMethodBadge method={order.paymentMethodId} size="sm" />
                <span>{order.paymentMethodName}</span>
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#646B8E]">Transaction ID (TrxID)</dt>
                <dd className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono font-bold text-[#0D1438]">
                    {order.transactionId}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('trx', order.transactionId)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E5CEDC] px-2 py-0.5 text-[11px] font-bold text-[#0D1438] hover:border-[#E60067] cursor-pointer"
                  >
                    {copiedField === 'trx' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B8E]">Sender Mobile Number</dt>
                <dd className="font-semibold text-[#0D1438] tabular-nums mt-0.5">
                  {order.senderMobileNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B8E]">Destination Account</dt>
                <dd className="font-semibold text-[#0D1438] tabular-nums mt-0.5">
                  {order.destinationNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#646B8E]">Last Verified By</dt>
                <dd className="text-xs font-semibold text-[#4A5275] mt-1">
                  {order.verifiedByEmail || 'Not verified yet'}
                </dd>
              </div>
            </dl>

            {/* Payment Screenshot Viewer */}
            <div className="pt-2">
              <p className="text-xs font-bold text-[#5A6285] mb-2">
                Payment Screenshot
              </p>
              {order.screenshotUrl ? (
                <div className="rounded-2xl border border-[#EFE0E9] bg-[#FFFBFD] p-3 space-y-2.5">
                  <img
                    src={order.screenshotUrl}
                    alt={`Payment screenshot for ${order.requestId}`}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-72 object-contain rounded-xl bg-white border border-[#F3E1EC]"
                  />
                  <div className="flex items-center justify-between text-xs text-[#5E6588]">
                    <span className="truncate">{order.screenshotFileName}</span>
                    <a
                      href={order.screenshotUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#E60067] hover:underline whitespace-nowrap"
                    >
                      <span>Open Full Image</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ) : order.screenshotFileName ? (
                <div className="flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-3 text-xs text-[#475569]">
                  <FileImage className="w-4 h-4 text-[#E60067] shrink-0" />
                  <span>
                    Customer selected <strong>{order.screenshotFileName}</strong>{' '}
                    (Firebase Storage upload unavailable or not enabled for
                    public uploads; verify via TrxID or WhatsApp).
                  </span>
                </div>
              ) : (
                <p className="text-xs text-[#7A81A3]">
                  No screenshot was attached with this request.
                </p>
              )}
            </div>

            {/* Quick Manual Payment Verification Actions */}
            <div className="pt-3 border-t border-[#F5E6EE]">
              <p className="text-xs font-bold text-[#0D1438] mb-2.5">
                Manual Verification Decision
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleMarkPaymentVerified}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Mark Payment Verified</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleMarkPaymentRejected}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-3 text-sm font-bold text-white transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  <span>Mark Payment Rejected</span>
                </button>
              </div>
            </div>
          </section>

          {/* Order Status & Internal Admin Notes Form */}
          <form
            onSubmit={handleSaveManualChanges}
            className="rounded-2xl bg-white border border-[#EFE0E9] p-5 space-y-4"
          >
            <h3 className="font-display text-sm font-bold text-[#0D1438] pb-3 border-b border-[#F5E6EE]">
              Order Status &amp; Internal Admin Notes
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="detail-payment-status"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Payment Status
                </label>
                <select
                  id="detail-payment-status"
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as PaymentStatus)
                  }
                  className="w-full rounded-xl border border-[#E5CEDC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                >
                  <option value="Payment Verification Pending">
                    Payment Verification Pending
                  </option>
                  <option value="Verified">Verified</option>
                  <option value="Payment Rejected">Payment Rejected</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-order-status"
                  className="block text-xs font-bold text-[#0D1438] mb-1.5"
                >
                  Order Status
                </label>
                <select
                  id="detail-order-status"
                  value={orderStatus}
                  onChange={(e) =>
                    setOrderStatus(e.target.value as OrderStatus)
                  }
                  className="w-full rounded-xl border border-[#E5CEDC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0D1438] focus:border-[#E60067] focus:outline-none"
                >
                  {ALL_ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="detail-admin-notes"
                className="block text-xs font-bold text-[#0D1438] mb-1.5"
              >
                Internal Admin Notes
              </label>
              <textarea
                id="detail-admin-notes"
                rows={3}
                maxLength={1000}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Record verification remarks, setup progress, or delivery notes..."
                className="w-full rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] px-3.5 py-2.5 text-sm text-[#0D1438] placeholder:text-[#8E95B3] focus:border-[#E60067] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E60067]/15"
              />
              <p className="mt-1 text-right text-[11px] text-[#7A81A3] tabular-nums">
                {adminNotes.length} / 1000
              </p>
            </div>

            {saveFeedback && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{saveFeedback}</span>
              </div>
            )}

            {saveError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-800">
                {saveError}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-5 py-3 text-sm font-bold text-white glow-pink disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Status &amp; Admin Notes</span>
                </>
              )}
            </button>
          </form>

          {/* Per-Order Verification & Status Audit History */}
          <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-[#F5E6EE]">
              <h3 className="font-display text-sm font-bold text-[#0D1438] flex items-center gap-2">
                <History
                  className="w-4 h-4 text-[#E60067]"
                  aria-hidden="true"
                />
                <span>Verification &amp; Status Audit History</span>
              </h3>
              <span className="text-[11px] font-semibold text-[#646B8E] tabular-nums">
                {orderAuditLogs.length} record
                {orderAuditLogs.length === 1 ? '' : 's'}
              </span>
            </div>

            {orderAuditLogs.length === 0 ? (
              <p className="text-xs text-[#646B8E]">
                No verification or status transitions logged yet for this
                request.
              </p>
            ) : (
              <ol className="space-y-3">
                {orderAuditLogs.map((log) => (
                  <li
                    key={log.id}
                    className="rounded-xl bg-[#FFFBFD] border border-[#F3E2EC] px-3.5 py-2.5 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#0D1438]">
                        {log.action}
                      </span>
                      <span className="text-[11px] text-[#7A81A3] tabular-nums">
                        {log.createdAt.toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                    <p className="text-[#4A5275] leading-relaxed">
                      {log.summary}
                    </p>
                    <p className="text-[11px] text-[#7A81A3]">
                      By {log.adminEmail}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
