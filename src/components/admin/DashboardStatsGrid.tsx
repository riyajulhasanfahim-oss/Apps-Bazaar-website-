import React from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader,
  ShieldAlert,
  Wallet,
  XCircle,
} from 'lucide-react';
import { formatBdt } from '../../data/orderConfig';
import { FirestoreOrderRecord } from '../../services/orderService';
import { AdminSectionId } from './AdminSidebar';

interface DashboardStatsGridProps {
  orders: FirestoreOrderRecord[];
  onNavigate: (section: AdminSectionId) => void;
}

export const DashboardStatsGrid: React.FC<DashboardStatsGridProps> = ({
  orders,
  onNavigate,
}) => {
  const totalRequests = orders.length;
  const pendingRequests = orders.filter(
    (o) =>
      o.orderStatus === 'Payment Verification Pending' ||
      o.paymentStatus === 'Payment Verification Pending'
  ).length;
  const paymentVerificationPending = orders.filter(
    (o) => o.paymentStatus === 'Payment Verification Pending'
  ).length;
  const paidOrders = orders.filter((o) => o.orderStatus === 'Paid').length;
  const processingOrders = orders.filter(
    (o) => o.orderStatus === 'Processing'
  ).length;
  const completedOrders = orders.filter(
    (o) => o.orderStatus === 'Completed'
  ).length;
  const rejectedOrders = orders.filter(
    (o) =>
      o.orderStatus === 'Payment Rejected' ||
      o.orderStatus === 'Order Rejected' ||
      o.paymentStatus === 'Payment Rejected'
  ).length;
  const totalVerifiedRevenue = orders
    .filter((o) => o.paymentStatus === 'Verified')
    .reduce((sum, o) => sum + (Number.isFinite(o.payableAmount) ? o.payableAmount : 0), 0);

  const statCards: {
    label: string;
    value: string;
    subtext: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
    targetSection: AdminSectionId;
    featured?: boolean;
  }[] = [
    {
      label: 'Total Requests',
      value: totalRequests.toLocaleString('en-US'),
      subtext: 'All submitted customer orders',
      icon: ClipboardList,
      accent: 'text-[#0D1438] bg-[#F1F5F9]',
      targetSection: 'all-requests',
    },
    {
      label: 'Pending Requests',
      value: pendingRequests.toLocaleString('en-US'),
      subtext: 'Awaiting initial action',
      icon: Clock,
      accent: 'text-amber-700 bg-amber-50',
      targetSection: 'pending-requests',
    },
    {
      label: 'Payment Verification Pending',
      value: paymentVerificationPending.toLocaleString('en-US'),
      subtext: 'Manual TrxID check required',
      icon: ShieldAlert,
      accent: 'text-[#E60067] bg-[#FFF0F7]',
      targetSection: 'payment-verification',
    },
    {
      label: 'Paid Orders',
      value: paidOrders.toLocaleString('en-US'),
      subtext: 'Verified & queued for setup',
      icon: BadgeCheck,
      accent: 'text-sky-700 bg-sky-50',
      targetSection: 'approved-orders',
    },
    {
      label: 'Processing Orders',
      value: processingOrders.toLocaleString('en-US'),
      subtext: 'App & website setup in progress',
      icon: Loader,
      accent: 'text-indigo-700 bg-indigo-50',
      targetSection: 'processing-orders',
    },
    {
      label: 'Completed Orders',
      value: completedOrders.toLocaleString('en-US'),
      subtext: 'Delivered to customer',
      icon: CheckCircle2,
      accent: 'text-emerald-700 bg-emerald-50',
      targetSection: 'completed-orders',
    },
    {
      label: 'Rejected Orders',
      value: rejectedOrders.toLocaleString('en-US'),
      subtext: 'Payment or order rejected',
      icon: XCircle,
      accent: 'text-red-700 bg-red-50',
      targetSection: 'rejected-orders',
    },
    {
      label: 'Total Verified Revenue',
      value: formatBdt(totalVerifiedRevenue),
      subtext: 'Strictly from verified payments',
      icon: Wallet,
      accent: 'text-[#FFC700] bg-white/10',
      targetSection: 'sales-reports',
      featured: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {statCards.map((card) => {
        const IconComp = card.icon;
        return (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.targetSection)}
            className={`text-left rounded-2xl p-5 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067] ${
              card.featured
                ? 'navy-card-gradient text-white shadow-[0_18px_40px_-20px_rgba(13,20,56,0.55)] hover:-translate-y-0.5'
                : 'bg-white border border-[#EFE0E9] hover:border-[#E60067]/45 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <p
                className={`text-xs font-bold leading-snug ${
                  card.featured ? 'text-white/80' : 'text-[#5A6285]'
                }`}
              >
                {card.label}
              </p>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
                aria-hidden="true"
              >
                <IconComp className="w-4 h-4" />
              </span>
            </div>

            <p
              className={`mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums leading-none ${
                card.featured ? 'text-[#FFC700]' : 'text-[#0D1438]'
              }`}
            >
              {card.value}
            </p>

            <p
              className={`mt-2 text-xs ${
                card.featured ? 'text-white/70' : 'text-[#747B9C]'
              }`}
            >
              {card.subtext}
            </p>
          </button>
        );
      })}
    </div>
  );
};
