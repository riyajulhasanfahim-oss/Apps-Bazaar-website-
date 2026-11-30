import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  History,
  Loader2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  AuditAction,
  AuditLogRecord,
  subscribeAuditLogs,
} from '../../services/auditLogService';

const ACTION_FILTER_OPTIONS: { value: 'all' | AuditAction; label: string }[] = [
  { value: 'all', label: 'All Actions' },
  { value: 'Payment Approved', label: 'Payment Approved' },
  { value: 'Payment Rejected', label: 'Payment Rejected' },
  { value: 'Order Status Changed', label: 'Order Status Changed' },
  { value: 'Package Created', label: 'Package Created' },
  { value: 'Package Updated', label: 'Package Updated' },
  { value: 'Package Deleted', label: 'Package Deleted' },
  { value: 'Payment Settings Updated', label: 'Payment Settings' },
  { value: 'Website Settings Updated', label: 'Website Settings' },
  { value: 'Delivery Notice Updated', label: 'Delivery Notice' },
  { value: 'Message Templates Updated', label: 'Message Templates' },
  { value: 'Admin Account Updated', label: 'Admin Accounts' },
];

function getActionBadgeStyle(action: AuditAction): string {
  switch (action) {
    case 'Payment Approved':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Payment Rejected':
    case 'Package Deleted':
      return 'bg-red-50 text-red-800 border-red-200';
    case 'Order Status Changed':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'Package Created':
    case 'Package Updated':
      return 'bg-pink-50 text-[#B80052] border-pink-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
}

export const AuditLogView: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<'all' | AuditAction>('all');

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsub = subscribeAuditLogs(
      (records) => {
        setLogs(records);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return logs.filter((entry) => {
      if (actionFilter !== 'all' && entry.action !== actionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.targetId.toLowerCase().includes(q) ||
        entry.targetLabel.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.adminEmail.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q)
      );
    });
  }, [logs, searchTerm, actionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1438]">
            Admin Audit Log
          </h1>
          <p className="mt-1 text-sm text-[#5A6285]">
            Append-only Firestore trail of manual payment approvals, rejections,
            order status updates, package edits, and settings changes.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#EFE0E9] px-3.5 py-2 text-xs font-bold text-[#0D1438] self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-[#E60067]" aria-hidden="true" />
          <span className="tabular-nums">{filteredLogs.length} entries</span>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Could not load audit logs</p>
            <p className="text-xs mt-1 break-all">{error}</p>
          </div>
        </div>
      )}

      {/* Search & Action Filter Controls */}
      <div className="rounded-2xl bg-white border border-[#EFE0E9] p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#8E95B3] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Request ID, package, summary, or admin email..."
            className="w-full rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] pl-10 pr-4 py-2.5 text-sm text-[#0D1438] placeholder:text-[#8E95B3] focus:border-[#E60067] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) =>
            setActionFilter(e.target.value as 'all' | AuditAction)
          }
          aria-label="Filter audit logs by action"
          className="rounded-xl border border-[#E5CEDC] bg-white px-4 py-2.5 text-sm font-semibold text-[#0D1438] focus:border-[#E60067] focus:outline-none md:w-56"
        >
          {ACTION_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Audit Log Table / Cards */}
      <div className="overflow-hidden rounded-2xl bg-white border border-[#EFE0E9] shadow-[0_14px_34px_-24px_rgba(13,20,56,0.12)]">
        {loading ? (
          <div className="flex items-center justify-center gap-2.5 py-16 text-sm font-semibold text-[#5A6285]">
            <Loader2 className="w-5 h-5 animate-spin text-[#E60067]" />
            <span>Loading audit records from Firestore...</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2.5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF2F8] text-[#E60067]">
              <History className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="font-display text-base font-bold text-[#0D1438]">
              No audit log entries yet
            </p>
            <p className="text-xs sm:text-sm text-[#646B8E] max-w-md mx-auto">
              Administrative actions such as approving payments, updating order
              statuses, editing packages, or saving settings will automatically
              appear here with timestamps.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F2DFEA] bg-[#FFF9FC] text-[11px] font-bold uppercase tracking-wider text-[#646B8E]">
                  <th className="py-3.5 px-4 whitespace-nowrap">Timestamp</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Action</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Target</th>
                  <th className="py-3.5 px-4">Details &amp; Transition</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5E7EF] text-sm">
                {filteredLogs.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-[#FFFBFD] transition-colors align-top"
                  >
                    <td className="py-3.5 px-4 text-xs font-medium text-[#5A6285] whitespace-nowrap tabular-nums">
                      {entry.createdAt.toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-bold ${getActionBadgeStyle(
                          entry.action
                        )}`}
                      >
                        {entry.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#0D1438] text-xs sm:text-sm">
                        {entry.targetLabel}
                      </p>
                      <p className="text-[11px] font-mono text-[#7A81A3]">
                        {entry.targetType} &middot; {entry.targetId}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 max-w-md">
                      <p className="text-xs sm:text-sm text-[#2A3154] leading-relaxed">
                        {entry.summary}
                      </p>
                      {(entry.previousState || entry.newState) && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#646B8E] flex-wrap">
                          {entry.previousState && (
                            <span>{entry.previousState}</span>
                          )}
                          {entry.previousState && entry.newState && (
                            <ArrowRight
                              className="w-3 h-3 text-[#E60067]"
                              aria-hidden="true"
                            />
                          )}
                          {entry.newState && (
                            <span className="text-[#0D1438] font-bold">
                              {entry.newState}
                            </span>
                          )}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-[#4A5275] whitespace-nowrap">
                      {entry.adminEmail}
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
