import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Search, Users } from 'lucide-react';
import { formatBdt } from '../../data/orderConfig';
import {
  FirestoreOrderRecord,
  formatWhatsAppUrl,
} from '../../services/orderService';
import { WhatsAppIcon } from '../SocialIcons';

interface CustomersViewProps {
  orders: FirestoreOrderRecord[];
  loading: boolean;
}

interface CustomerAggregate {
  key: string;
  name: string;
  mobileNumber: string;
  whatsappNumber: string;
  imoNumber: string;
  totalOrders: number;
  verifiedSpend: number;
  latestOrderDate: Date;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  orders,
  loading,
}) => {
  const [search, setSearch] = useState('');
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const customers = useMemo(() => {
    const map = new Map<string, CustomerAggregate>();
    for (const order of orders) {
      const key = order.whatsappNumber || order.mobileNumber;
      const existing = map.get(key);
      const verifiedIncrement =
        order.paymentStatus === 'Verified' ? order.payableAmount : 0;

      if (!existing) {
        map.set(key, {
          key,
          name: order.customerName,
          mobileNumber: order.mobileNumber,
          whatsappNumber: order.whatsappNumber,
          imoNumber: order.imoNumber,
          totalOrders: 1,
          verifiedSpend: verifiedIncrement,
          latestOrderDate: order.createdAt,
        });
      } else {
        existing.totalOrders += 1;
        existing.verifiedSpend += verifiedIncrement;
        if (order.createdAt > existing.latestOrderDate) {
          existing.latestOrderDate = order.createdAt;
          existing.name = order.customerName;
        }
        if (!existing.imoNumber && order.imoNumber) {
          existing.imoNumber = order.imoNumber;
        }
      }
    }

    const list = Array.from(map.values()).sort(
      (a, b) => b.latestOrderDate.getTime() - a.latestOrderDate.getTime()
    );

    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) =>
      [c.name, c.mobileNumber, c.whatsappNumber, c.imoNumber]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [orders, search]);

  const handleCopyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(phone);
      setTimeout(() => setCopiedPhone(null), 2000);
    } catch {
      setCopiedPhone(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0D1438]">
            Customers
          </h2>
          <p className="mt-0.5 text-sm text-[#5A6285]">
            Customer directory aggregated directly from live Firestore order
            requests.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D85A6]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer or phone..."
            className="w-full rounded-xl border border-[#E5CEDC] bg-white pl-10 pr-4 py-2 text-sm text-[#0D1438] placeholder:text-[#8E95B3] focus:border-[#E60067] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white border border-[#EFE0E9]">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-12 rounded-xl bg-[#F8F1F5] animate-pulse"
              />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F7] text-[#E60067] mb-3">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base font-bold text-[#0D1438]">
              No customer records yet
            </h3>
            <p className="mt-1 text-sm text-[#5E6588]">
              Customer contact profiles will automatically populate as orders
              are submitted.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE0E9] bg-[#FFF9FC] text-[11px] font-bold text-[#5A6285]">
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Mobile Number</th>
                  <th className="py-3 px-4">WhatsApp Number</th>
                  <th className="py-3 px-4">IMO Number</th>
                  <th className="py-3 px-4 text-right">Requests</th>
                  <th className="py-3 px-4 text-right">Verified Spend</th>
                  <th className="py-3 px-4">Last Order</th>
                  <th className="py-3 px-4 text-right">Quick Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5E7EF] text-sm">
                {customers.map((customer) => (
                  <tr
                    key={customer.key}
                    className="hover:bg-[#FFF5FA]/70 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-[#0D1438]">
                      {customer.name}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-[#2E365C]">
                      {customer.mobileNumber}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-[#2E365C]">
                      {customer.whatsappNumber}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-[#646B8E]">
                      {customer.imoNumber || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#0D1438] tabular-nums">
                      {customer.totalOrders}
                    </td>
                    <td className="py-3.5 px-4 text-right font-display font-extrabold text-[#E60067] tabular-nums">
                      {formatBdt(customer.verifiedSpend)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5A6285] tabular-nums whitespace-nowrap">
                      {customer.latestOrderDate.toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={formatWhatsAppUrl(
                            customer.whatsappNumber,
                            `Hello ${customer.name}, contacting you from Apps Bazaar support.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] hover:bg-[#15803D] px-2.5 py-1.5 text-xs font-bold text-white"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5" />
                          <span>Chat</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyPhone(customer.mobileNumber)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5CEDC] bg-white hover:border-[#E60067] px-2.5 py-1.5 text-xs font-bold text-[#0D1438] cursor-pointer"
                        >
                          {copiedPhone === customer.mobileNumber ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
