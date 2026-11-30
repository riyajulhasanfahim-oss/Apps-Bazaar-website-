import React from 'react';
import {
  BarChart3,
  BellRing,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Globe,
  History,
  LayoutDashboard,
  Loader,
  LogOut,
  Package,
  Settings,
  ShieldCheck,
  Users,
  X,
  XCircle,
  BadgeCheck,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';

export type AdminSectionId =
  | 'dashboard'
  | 'all-requests'
  | 'pending-requests'
  | 'payment-verification'
  | 'approved-orders'
  | 'processing-orders'
  | 'completed-orders'
  | 'rejected-orders'
  | 'customers'
  | 'sales-reports'
  | 'website-management'
  | 'package-management'
  | 'payment-settings'
  | 'delivery-notice'
  | 'audit-log'
  | 'settings';

export interface AdminNavCounts {
  all: number;
  pending: number;
  verification: number;
  approved: number;
  processing: number;
  completed: number;
  rejected: number;
  customers: number;
}

interface AdminSidebarProps {
  activeSection: AdminSectionId;
  counts: AdminNavCounts;
  adminEmail: string;
  mobileOpen: boolean;
  onSelectSection: (section: AdminSectionId) => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

interface SidebarNavItem {
  id: AdminSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  countKey?: keyof AdminNavCounts;
  dividerBefore?: boolean;
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'all-requests', label: 'All Requests', icon: ClipboardList, countKey: 'all' },
  { id: 'pending-requests', label: 'Pending Requests', icon: Clock, countKey: 'pending' },
  {
    id: 'payment-verification',
    label: 'Payment Verification',
    icon: ShieldCheck,
    countKey: 'verification',
  },
  { id: 'approved-orders', label: 'Approved Orders', icon: BadgeCheck, countKey: 'approved' },
  { id: 'processing-orders', label: 'Processing Orders', icon: Loader, countKey: 'processing' },
  { id: 'completed-orders', label: 'Completed Orders', icon: CheckCircle2, countKey: 'completed' },
  { id: 'rejected-orders', label: 'Rejected Orders', icon: XCircle, countKey: 'rejected' },
  { id: 'customers', label: 'Customers', icon: Users, countKey: 'customers' },
  { id: 'sales-reports', label: 'Sales Reports', icon: BarChart3 },
  {
    id: 'website-management',
    label: 'Website Management',
    icon: Globe,
    dividerBefore: true,
  },
  { id: 'package-management', label: 'Package Management', icon: Package },
  { id: 'payment-settings', label: 'Payment Settings', icon: CreditCard },
  { id: 'delivery-notice', label: 'Delivery Notice', icon: BellRing },
  { id: 'audit-log', label: 'Audit Log', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeSection,
  counts,
  adminEmail,
  mobileOpen,
  onSelectSection,
  onCloseMobile,
  onLogout,
}) => {
  const renderNavContent = () => (
    <div className="flex h-full flex-col bg-[#080D26] text-white">
      {/* Sidebar Header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10 shrink-0">
        <BrandLogo variant="dark" size="sm" />
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
          aria-label="Close navigation sidebar"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        aria-label="Admin Sidebar Navigation"
      >
        {SIDEBAR_ITEMS.map((item) => {
          const IconComp = item.icon;
          const isActive = activeSection === item.id;
          const count = item.countKey ? counts[item.countKey] : undefined;

          return (
            <React.Fragment key={item.id}>
              {item.dividerBefore && (
                <div className="pt-3 pb-1 px-3">
                  <div className="border-t border-white/10 pt-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                      Storefront &amp; Settings
                    </p>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#E60067] text-white shadow-[0_8px_20px_-8px_rgba(230,0,103,0.75)]'
                    : 'text-white/75 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>

                {typeof count === 'number' && (
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 ${
                      isActive ? 'text-white/95' : 'text-white/55'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Admin Profile & Logout */}
      <div className="border-t border-white/10 p-3.5 shrink-0 space-y-2.5">
        <div className="px-2">
          <p className="text-[11px] font-semibold text-[#FF7AB6]">
            Authorized Admin
          </p>
          <p className="text-xs font-medium text-white/80 truncate mt-0.5">
            {adminEmail}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/80 hover:bg-red-500/15 hover:text-red-300 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-white/10">
        <div className="sticky top-0 h-screen">{renderNavContent()}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#080D26]/65 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-2xl">
            {renderNavContent()}
          </aside>
        </div>
      )}
    </>
  );
};
