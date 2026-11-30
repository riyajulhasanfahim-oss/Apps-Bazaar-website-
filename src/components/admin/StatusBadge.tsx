import React from 'react';
import {
  CheckCircle2,
  Clock,
  Loader,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { OrderStatus, PaymentStatus } from '../../services/orderService';

export const PaymentStatusBadge: React.FC<{ status: PaymentStatus }> = ({
  status,
}) => {
  switch (status) {
    case 'Verified':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>Verified</span>
        </span>
      );
    case 'Payment Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-bold text-red-800 whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
          <span>Payment Rejected</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          <span>Verification Pending</span>
        </span>
      );
  }
};

export const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({
  status,
}) => {
  switch (status) {
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>Completed</span>
        </span>
      );
    case 'Paid':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs font-bold text-sky-800 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
          <span>Paid</span>
        </span>
      );
    case 'Processing':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-bold text-indigo-800 whitespace-nowrap">
          <Loader className="w-3.5 h-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
          <span>Processing</span>
        </span>
      );
    case 'Payment Rejected':
    case 'Order Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-bold text-red-800 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          <span>Payment Verification Pending</span>
        </span>
      );
  }
};
