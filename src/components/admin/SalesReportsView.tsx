import React, { useMemo } from 'react';
import { BarChart3, Calendar, CheckCircle2, Wallet } from 'lucide-react';
import { PAYMENT_METHODS, formatBdt } from '../../data/orderConfig';
import { FirestoreOrderRecord } from '../../services/orderService';
import { PaymentMethodBadge } from '../order/PaymentMethodIcons';

interface SalesReportsViewProps {
  orders: FirestoreOrderRecord[];
}

export const SalesReportsView: React.FC<SalesReportsViewProps> = ({
  orders,
}) => {
  const analytics = useMemo(() => {
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const thisMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    let dailyOrdersCount = 0;
    let dailyVerifiedRevenue = 0;
    let monthlyOrdersCount = 0;
    let monthlyVerifiedRevenue = 0;
    let totalVerifiedRevenue = 0;
    let completedOrderCount = 0;

    const byDate = new Map<
      string,
      { dateKey: string; totalOrders: number; verifiedRevenue: number; completed: number }
    >();
    const byMonth = new Map<
      string,
      { monthKey: string; totalOrders: number; verifiedRevenue: number; completed: number }
    >();
    const byMethod = new Map<
      string,
      { id: string; name: string; totalOrders: number; verifiedOrders: number; verifiedRevenue: number }
    >();

    for (const method of PAYMENT_METHODS) {
      byMethod.set(method.id, {
        id: method.id,
        name: method.name,
        totalOrders: 0,
        verifiedOrders: 0,
        verifiedRevenue: 0,
      });
    }

    for (const order of orders) {
      const y = order.createdAt.getFullYear();
      const m = String(order.createdAt.getMonth() + 1).padStart(2, '0');
      const d = String(order.createdAt.getDate()).padStart(2, '0');
      const dateKey = `${y}-${m}-${d}`;
      const monthKey = `${y}-${m}`;

      const isVerified = order.paymentStatus === 'Verified';
      const isCompleted = order.orderStatus === 'Completed';
      const verifiedAmt = isVerified ? order.payableAmount : 0;

      if (isVerified) totalVerifiedRevenue += order.payableAmount;
      if (isCompleted) completedOrderCount += 1;

      if (dateKey === todayKey) {
        dailyOrdersCount += 1;
        dailyVerifiedRevenue += verifiedAmt;
      }

      if (monthKey === thisMonthKey) {
        monthlyOrdersCount += 1;
        monthlyVerifiedRevenue += verifiedAmt;
      }

      const dayEntry = byDate.get(dateKey) ?? {
        dateKey,
        totalOrders: 0,
        verifiedRevenue: 0,
        completed: 0,
      };
      dayEntry.totalOrders += 1;
      dayEntry.verifiedRevenue += verifiedAmt;
      if (isCompleted) dayEntry.completed += 1;
      byDate.set(dateKey, dayEntry);

      const monthEntry = byMonth.get(monthKey) ?? {
        monthKey,
        totalOrders: 0,
        verifiedRevenue: 0,
        completed: 0,
      };
      monthEntry.totalOrders += 1;
      monthEntry.verifiedRevenue += verifiedAmt;
      if (isCompleted) monthEntry.completed += 1;
      byMonth.set(monthKey, monthEntry);

      const methodEntry = byMethod.get(order.paymentMethodId);
      if (methodEntry) {
        methodEntry.totalOrders += 1;
        if (isVerified) {
          methodEntry.verifiedOrders += 1;
          methodEntry.verifiedRevenue += order.payableAmount;
        }
      }
    }

    return {
      dailyOrdersCount,
      dailyVerifiedRevenue,
      monthlyOrdersCount,
      monthlyVerifiedRevenue,
      totalVerifiedRevenue,
      completedOrderCount,
      dailyRows: Array.from(byDate.values())
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
        .slice(0, 14),
      monthlyRows: Array.from(byMonth.values())
        .sort((a, b) => b.monthKey.localeCompare(a.monthKey))
        .slice(0, 12),
      methodRows: Array.from(byMethod.values()),
    };
  }, [orders]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438]">
          Sales Reports &amp; Payment Analytics
        </h2>
        <p className="mt-0.5 text-sm text-[#5A6285]">
          Real-time figures calculated exclusively from Cloud Firestore records.
        </p>
      </div>

      {/* Top 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#EFE0E9] p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[#5A6285]">
            <span>Daily Orders (Today)</span>
            <Calendar className="w-4 h-4 text-[#E60067]" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[#0D1438] tabular-nums">
            {analytics.dailyOrdersCount}
          </p>
          <p className="mt-1 text-xs text-[#646B8E] tabular-nums">
            Verified today: {formatBdt(analytics.dailyVerifiedRevenue)}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#EFE0E9] p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[#5A6285]">
            <span>Monthly Orders</span>
            <BarChart3 className="w-4 h-4 text-[#E60067]" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[#0D1438] tabular-nums">
            {analytics.monthlyOrdersCount}
          </p>
          <p className="mt-1 text-xs text-[#646B8E] tabular-nums">
            Verified this month: {formatBdt(analytics.monthlyVerifiedRevenue)}
          </p>
        </div>

        <div className="rounded-2xl navy-card-gradient text-white p-5">
          <div className="flex items-center justify-between text-xs font-bold text-white/80">
            <span>Total Verified Revenue</span>
            <Wallet className="w-4 h-4 text-[#FFC700]" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[#FFC700] tabular-nums">
            {formatBdt(analytics.totalVerifiedRevenue)}
          </p>
          <p className="mt-1 text-xs text-white/70">
            Excludes pending &amp; rejected payments
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#EFE0E9] p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[#5A6285]">
            <span>Completed Order Count</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[#0D1438] tabular-nums">
            {analytics.completedOrderCount}
          </p>
          <p className="mt-1 text-xs text-[#646B8E] tabular-nums">
            Out of {orders.length} total requests
          </p>
        </div>
      </div>

      {/* Payment Method Breakdown */}
      <section className="rounded-2xl bg-white border border-[#EFE0E9] p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#0D1438]">
          Payment Method Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analytics.methodRows.map((row) => {
            const sharePct =
              analytics.totalVerifiedRevenue > 0
                ? Math.round(
                    (row.verifiedRevenue / analytics.totalVerifiedRevenue) * 100
                  )
                : 0;
            return (
              <div
                key={row.id}
                className="rounded-xl border border-[#F2E0EB] bg-[#FFFBFD] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <PaymentMethodBadge
                      method={row.id as 'bkash' | 'nagad' | 'rocket' | 'upay'}
                      size="sm"
                    />
                    <div>
                      <p className="font-display text-sm font-bold text-[#0D1438]">
                        {row.name}
                      </p>
                      <p className="text-xs text-[#646B8E] tabular-nums">
                        {row.totalOrders} total &middot; {row.verifiedOrders}{' '}
                        verified
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-base font-extrabold text-[#E60067] tabular-nums">
                      {formatBdt(row.verifiedRevenue)}
                    </p>
                    <p className="text-[11px] font-semibold text-[#646B8E] tabular-nums">
                      {sharePct}% share
                    </p>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-[#F3E2EC] overflow-hidden">
                  <div
                    style={{ width: `${sharePct}%` }}
                    className="h-full rounded-full pink-cta-gradient transition-all duration-300"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily & Monthly Breakdown Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="overflow-hidden rounded-2xl bg-white border border-[#EFE0E9]">
          <div className="px-5 py-4 border-b border-[#F3E3EC]">
            <h3 className="font-display text-sm font-bold text-[#0D1438]">
              Daily Orders Breakdown
            </h3>
          </div>
          {analytics.dailyRows.length === 0 ? (
            <p className="p-6 text-sm text-[#646B8E] text-center">
              No daily order records yet.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#FFF9FC] border-b border-[#F3E3EC] text-[11px] font-bold text-[#5A6285]">
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4 text-right">Orders</th>
                  <th className="py-2.5 px-4 text-right">Completed</th>
                  <th className="py-2.5 px-4 text-right">Verified Rev.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6EAF0]">
                {analytics.dailyRows.map((row) => (
                  <tr key={row.dateKey}>
                    <td className="py-2.5 px-4 font-semibold text-[#0D1438] tabular-nums">
                      {row.dateKey}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {row.totalOrders}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-emerald-700 font-semibold">
                      {row.completed}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-[#E60067] tabular-nums">
                      {formatBdt(row.verifiedRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl bg-white border border-[#EFE0E9]">
          <div className="px-5 py-4 border-b border-[#F3E3EC]">
            <h3 className="font-display text-sm font-bold text-[#0D1438]">
              Monthly Orders Breakdown
            </h3>
          </div>
          {analytics.monthlyRows.length === 0 ? (
            <p className="p-6 text-sm text-[#646B8E] text-center">
              No monthly order records yet.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#FFF9FC] border-b border-[#F3E3EC] text-[11px] font-bold text-[#5A6285]">
                  <th className="py-2.5 px-4">Month</th>
                  <th className="py-2.5 px-4 text-right">Orders</th>
                  <th className="py-2.5 px-4 text-right">Completed</th>
                  <th className="py-2.5 px-4 text-right">Verified Rev.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6EAF0]">
                {analytics.monthlyRows.map((row) => (
                  <tr key={row.monthKey}>
                    <td className="py-2.5 px-4 font-semibold text-[#0D1438] tabular-nums">
                      {row.monthKey}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {row.totalOrders}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-emerald-700 font-semibold">
                      {row.completed}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-[#E60067] tabular-nums">
                      {formatBdt(row.verifiedRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
};
