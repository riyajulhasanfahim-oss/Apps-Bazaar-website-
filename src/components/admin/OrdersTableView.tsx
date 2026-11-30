import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Eye,
  FileImage,
  Filter,
  RotateCcw,
  Search,
} from 'lucide-react';
import { PAYMENT_METHODS, formatBdt } from '../../data/orderConfig';
import {
  ALL_ORDER_STATUSES,
  ALL_PAYMENT_STATUSES,
  FirestoreOrderRecord,
} from '../../services/orderService';
import { PaymentMethodBadge } from '../order/PaymentMethodIcons';
import { OrderStatusBadge, PaymentStatusBadge } from './StatusBadge';

interface OrdersTableViewProps {
  title: string;
  subtitle: string;
  orders: FirestoreOrderRecord[];
  loading: boolean;
  onSelectOrder: (order: FirestoreOrderRecord) => void;
}

export const OrdersTableView: React.FC<OrdersTableViewProps> = ({
  title,
  subtitle,
  orders,
  loading,
  onSelectOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      if (q) {
        const haystacks = [
          order.requestId,
          order.customerName,
          order.mobileNumber,
          order.whatsappNumber,
          order.imoNumber,
          order.senderMobileNumber,
          order.transactionId,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystacks.includes(q)) return false;
      }

      if (
        paymentMethodFilter !== 'all' &&
        order.paymentMethodId !== paymentMethodFilter
      ) {
        return false;
      }

      if (
        paymentStatusFilter !== 'all' &&
        order.paymentStatus !== paymentStatusFilter
      ) {
        return false;
      }

      if (
        orderStatusFilter !== 'all' &&
        order.orderStatus !== orderStatusFilter
      ) {
        return false;
      }

      if (dateFilter) {
        const y = order.createdAt.getFullYear();
        const m = String(order.createdAt.getMonth() + 1).padStart(2, '0');
        const d = String(order.createdAt.getDate()).padStart(2, '0');
        const orderDateStr = `${y}-${m}-${d}`;
        if (orderDateStr !== dateFilter) return false;
      }

      return true;
    });
  }, [
    orders,
    searchQuery,
    paymentMethodFilter,
    paymentStatusFilter,
    orderStatusFilter,
    dateFilter,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    paymentMethodFilter !== 'all' ||
    paymentStatusFilter !== 'all' ||
    orderStatusFilter !== 'all' ||
    Boolean(dateFilter);

  const handleResetFilters = () => {
    setSearchQuery('');
    setPaymentMethodFilter('all');
    setPaymentStatusFilter('all');
    setOrderStatusFilter('all');
    setDateFilter('');
  };

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438]">
            {title}
          </h2>
          <p className="mt-0.5 text-sm text-[#5A6285]">{subtitle}</p>
        </div>
        <p className="text-xs font-bold text-[#646B8E] tabular-nums whitespace-nowrap">
          Showing {filteredOrders.length} of {orders.length} records
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl bg-white border border-[#EFE0E9] p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D85A6]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Request ID, customer name, or phone..."
              aria-label="Search orders by Request ID, customer name, or phone number"
              className="w-full rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] pl-10 pr-4 py-2.5 text-sm text-[#0D1438] placeholder:text-[#8E95B3] focus:border-[#E60067] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E60067]/15"
            />
          </div>

          {/* Payment Method Filter */}
          <div className="md:col-span-2">
            <select
              value={paymentMethodFilter}
              onChange={(e) => setPaymentMethodFilter(e.target.value)}
              aria-label="Filter by payment method"
              className="w-full rounded-xl border border-[#E5CEDC] bg-white px-3 py-2.5 text-xs sm:text-sm font-medium text-[#0D1438] focus:border-[#E60067] focus:outline-none"
            >
              <option value="all">All Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Status Filter */}
          <div className="md:col-span-2">
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              aria-label="Filter by payment status"
              className="w-full rounded-xl border border-[#E5CEDC] bg-white px-3 py-2.5 text-xs sm:text-sm font-medium text-[#0D1438] focus:border-[#E60067] focus:outline-none"
            >
              <option value="all">All Payment Status</option>
              {ALL_PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Order Status Filter */}
          <div className="md:col-span-3 flex gap-2">
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              aria-label="Filter by order status"
              className="flex-1 min-w-0 rounded-xl border border-[#E5CEDC] bg-white px-3 py-2.5 text-xs sm:text-sm font-medium text-[#0D1438] focus:border-[#E60067] focus:outline-none"
            >
              <option value="all">All Order Status</option>
              {ALL_ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Filter + Reset Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F7E8F0]">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#7D85A6]" aria-hidden="true" />
            <label
              htmlFor="admin-date-filter"
              className="text-xs font-semibold text-[#5A6285]"
            >
              Submission Date:
            </label>
            <input
              id="admin-date-filter"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-lg border border-[#E5CEDC] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0D1438] focus:border-[#E60067] focus:outline-none tabular-nums"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EED0E2] bg-[#FFF5FA] px-3 py-1.5 text-xs font-bold text-[#C20058] hover:bg-[#FFE8F3] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Responsive Table Card */}
      <div className="overflow-hidden rounded-2xl bg-white border border-[#EFE0E9]">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-11 rounded-xl bg-[#F8F1F5] animate-pulse"
              />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F7] text-[#E60067] mb-3">
              <Filter className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base font-bold text-[#0D1438]">
              {orders.length === 0
                ? 'No customer order requests yet'
                : 'No requests match your current search or filters'}
            </h3>
            <p className="mt-1 text-sm text-[#5E6588] max-w-md mx-auto">
              {orders.length === 0
                ? 'New orders submitted from the Apps Bazaar checkout page will appear here in real time.'
                : 'Try adjusting your search query, payment method, status, or date filter.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-2 rounded-full pink-cta-gradient px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1380px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE0E9] bg-[#FFF9FC] text-[11px] font-bold text-[#5A6285]">
                  <th className="py-3 px-4 whitespace-nowrap">Request ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Customer Name</th>
                  <th className="py-3 px-4 whitespace-nowrap">Phone Number</th>
                  <th className="py-3 px-4 whitespace-nowrap">WhatsApp</th>
                  <th className="py-3 px-4 whitespace-nowrap">IMO</th>
                  <th className="py-3 px-4 whitespace-nowrap">Package</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                  <th className="py-3 px-4 whitespace-nowrap">Method</th>
                  <th className="py-3 px-4 whitespace-nowrap">Sender Number</th>
                  <th className="py-3 px-4 whitespace-nowrap">Transaction ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Screenshot</th>
                  <th className="py-3 px-4 whitespace-nowrap">Submitted</th>
                  <th className="py-3 px-4 whitespace-nowrap">Payment Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">Order Status</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5E7EF] text-xs sm:text-[13px]">
                {filteredOrders.map((order) => {
                  const submittedFormatted = order.createdAt.toLocaleString(
                    undefined,
                    {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }
                  );

                  return (
                    <tr
                      key={order.id}
                      onClick={() => onSelectOrder(order)}
                      className="hover:bg-[#FFF5FA]/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#0D1438] whitespace-nowrap">
                        {order.requestId}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#0D1438] whitespace-nowrap max-w-[160px] truncate">
                        {order.customerName}
                      </td>
                      <td className="py-3 px-4 text-[#2E365C] tabular-nums whitespace-nowrap">
                        {order.mobileNumber}
                      </td>
                      <td className="py-3 px-4 text-[#2E365C] tabular-nums whitespace-nowrap">
                        {order.whatsappNumber}
                      </td>
                      <td className="py-3 px-4 text-[#646B8E] tabular-nums whitespace-nowrap">
                        {order.imoNumber || '—'}
                      </td>
                      <td className="py-3 px-4 text-[#1E2549] font-medium max-w-[180px] truncate">
                        {order.packageName}
                      </td>
                      <td className="py-3 px-4 text-right font-display font-extrabold text-[#E60067] tabular-nums whitespace-nowrap">
                        {formatBdt(order.payableAmount)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 font-semibold text-[#0D1438]">
                          <PaymentMethodBadge
                            method={order.paymentMethodId}
                            size="sm"
                          />
                          <span>{order.paymentMethodName}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#2E365C] tabular-nums whitespace-nowrap">
                        {order.senderMobileNumber}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#0D1438] whitespace-nowrap">
                        {order.transactionId}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {order.screenshotUrl ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <FileImage className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Attached</span>
                          </span>
                        ) : order.screenshotFileName ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5E6588]">
                            <FileImage className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Filename Only</span>
                          </span>
                        ) : (
                          <span className="text-xs text-[#8A91B0]">None</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#5A6285] tabular-nums whitespace-nowrap">
                        {submittedFormatted}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <OrderStatusBadge status={order.orderStatus} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectOrder(order);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EED0E2] bg-white px-3 py-1.5 text-xs font-bold text-[#0D1438] hover:border-[#E60067] hover:text-[#E60067] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
