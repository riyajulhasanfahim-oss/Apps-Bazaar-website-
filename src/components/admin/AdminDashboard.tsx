import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowUpRight, Menu } from 'lucide-react';
import { User, signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import {
  FirestoreOrderRecord,
  subscribeToOrders,
} from '../../services/orderService';
import {
  DEFAULT_DELIVERY_NOTICE,
  DEFAULT_MESSAGE_TEMPLATES,
  DeliveryNoticeConfig,
  MessageTemplatesConfig,
  subscribeDeliveryNotice,
  subscribeMessageTemplates,
} from '../../services/siteConfigService';
import {
  AdminNavCounts,
  AdminSectionId,
  AdminSidebar,
} from './AdminSidebar';
import { DashboardStatsGrid } from './DashboardStatsGrid';
import { OrdersTableView } from './OrdersTableView';
import { OrderDetailDrawer } from './OrderDetailDrawer';
import { CustomersView } from './CustomersView';
import { SalesReportsView } from './SalesReportsView';
import { AdminSettingsView } from './AdminSettingsView';
import { WebsiteManagementView } from './WebsiteManagementView';
import { PackageManagementView } from './PackageManagementView';
import { PaymentSettingsView } from './PaymentSettingsView';
import { DeliveryNoticeView } from './DeliveryNoticeView';
import { AuditLogView } from './AuditLogView';

interface AdminDashboardProps {
  adminUser: User;
  onBackHome: () => void;
}

const SECTION_META: Record<AdminSectionId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Admin Dashboard',
    subtitle: 'Live overview of Apps Bazaar orders, manual payment verification, and verified revenue.',
  },
  'all-requests': {
    title: 'All Customer Requests',
    subtitle: 'Complete list of submitted Ludo Game App + Website requests from Cloud Firestore.',
  },
  'pending-requests': {
    title: 'Pending Requests',
    subtitle: 'New customer requests waiting for review and payment confirmation.',
  },
  'payment-verification': {
    title: 'Payment Verification Queue',
    subtitle: 'Inspect submitted Transaction IDs and screenshots to manually verify or reject payments.',
  },
  'approved-orders': {
    title: 'Approved / Paid Orders',
    subtitle: 'Orders with manually verified payments ready for app and website setup.',
  },
  'processing-orders': {
    title: 'Processing Orders',
    subtitle: 'Orders currently undergoing Apps Bazaar app and website configuration.',
  },
  'completed-orders': {
    title: 'Completed Orders',
    subtitle: 'Successfully delivered Ludo Game App + Website packages.',
  },
  'rejected-orders': {
    title: 'Rejected Orders',
    subtitle: 'Requests where manual payment verification failed or the order was rejected.',
  },
  customers: {
    title: 'Customers',
    subtitle: 'Contact details and order totals for Apps Bazaar customers.',
  },
  'sales-reports': {
    title: 'Sales Reports',
    subtitle: 'Daily, monthly, and payment method breakdown from verified Firestore orders.',
  },
  'website-management': {
    title: 'Website Management',
    subtitle: 'Edit public branding, hero copy, contact details, social links, footer, and announcement notice.',
  },
  'package-management': {
    title: 'Package Management',
    subtitle: 'Create, update, enable, disable, or feature Ludo Game App + Website packages.',
  },
  'payment-settings': {
    title: 'Payment Settings',
    subtitle: 'Manage bKash, Nagad, Rocket, and Upay receiving numbers, account types, and instructions.',
  },
  'delivery-notice': {
    title: 'Delivery Notice',
    subtitle: 'Control the estimated app setup timeframe shown after customer checkout.',
  },
  'audit-log': {
    title: 'Audit Log',
    subtitle: 'Immutable log of admin payment verifications, status changes, and storefront updates.',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage customer message templates and authorized administrator accounts.',
  },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminUser,
  onBackHome,
}) => {
  const [activeSection, setActiveSection] =
    useState<AdminSectionId>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<FirestoreOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [messageTemplates, setMessageTemplates] =
    useState<MessageTemplatesConfig>(DEFAULT_MESSAGE_TEMPLATES);
  const [deliveryNotice, setDeliveryNotice] = useState<DeliveryNoticeConfig>(
    DEFAULT_DELIVERY_NOTICE
  );

  useEffect(() => {
    setLoadingOrders(true);
    setFirestoreError(null);

    const unsubscribe = subscribeToOrders(
      (records) => {
        setOrders(records);
        setLoadingOrders(false);
      },
      (err) => {
        setFirestoreError(err.message);
        setLoadingOrders(false);
      }
    );

    const unsubTemplates = subscribeMessageTemplates(setMessageTemplates);
    const unsubDelivery = subscribeDeliveryNotice(setDeliveryNotice);

    return () => {
      unsubscribe();
      unsubTemplates();
      unsubDelivery();
    };
  }, []);

  const navCounts: AdminNavCounts = useMemo(() => {
    const uniqueCustomers = new Set(
      orders.map((o) => o.whatsappNumber || o.mobileNumber)
    );
    return {
      all: orders.length,
      pending: orders.filter(
        (o) =>
          o.orderStatus === 'Payment Verification Pending' ||
          o.paymentStatus === 'Payment Verification Pending'
      ).length,
      verification: orders.filter(
        (o) => o.paymentStatus === 'Payment Verification Pending'
      ).length,
      approved: orders.filter((o) => o.orderStatus === 'Paid').length,
      processing: orders.filter((o) => o.orderStatus === 'Processing').length,
      completed: orders.filter((o) => o.orderStatus === 'Completed').length,
      rejected: orders.filter(
        (o) =>
          o.orderStatus === 'Payment Rejected' ||
          o.orderStatus === 'Order Rejected' ||
          o.paymentStatus === 'Payment Rejected'
      ).length,
      customers: uniqueCustomers.size,
    };
  }, [orders]);

  const sectionOrders = useMemo(() => {
    switch (activeSection) {
      case 'pending-requests':
        return orders.filter(
          (o) =>
            o.orderStatus === 'Payment Verification Pending' ||
            o.paymentStatus === 'Payment Verification Pending'
        );
      case 'payment-verification':
        return orders.filter(
          (o) => o.paymentStatus === 'Payment Verification Pending'
        );
      case 'approved-orders':
        return orders.filter((o) => o.orderStatus === 'Paid');
      case 'processing-orders':
        return orders.filter((o) => o.orderStatus === 'Processing');
      case 'completed-orders':
        return orders.filter((o) => o.orderStatus === 'Completed');
      case 'rejected-orders':
        return orders.filter(
          (o) =>
            o.orderStatus === 'Payment Rejected' ||
            o.orderStatus === 'Order Rejected' ||
            o.paymentStatus === 'Payment Rejected'
        );
      default:
        return orders;
    }
  }, [orders, activeSection]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const handleLogout = async () => {
    await signOut(auth);
  };

  const currentMeta = SECTION_META[activeSection];

  return (
    <div className="min-h-screen flex bg-[#FFF9FC] text-[#0D1438]">
      <AdminSidebar
        activeSection={activeSection}
        counts={navCounts}
        adminEmail={adminUser.email || adminUser.uid}
        mobileOpen={mobileSidebarOpen}
        onSelectSection={(section) => setActiveSection(section)}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#EFE0E9] bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EED0E2] bg-white text-[#0D1438] hover:border-[#E60067] cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#7A81A3] truncate">
                Apps Bazaar Admin &nbsp;/&nbsp;{' '}
                <span className="text-[#0D1438] font-bold">
                  {currentMeta.title}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EED0E2] bg-white hover:border-[#E60067] hover:text-[#E60067] px-3.5 py-2 text-xs font-bold text-[#0D1438] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View Storefront</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          {firestoreError && (
            <div className="flex items-start gap-3 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Firestore Connection Error</p>
                <p className="text-xs mt-1 break-all">{firestoreError}</p>
              </div>
            </div>
          )}

          {activeSection === 'dashboard' && (
            <>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1438]">
                  {currentMeta.title}
                </h1>
                <p className="mt-1 text-sm text-[#5A6285]">
                  {currentMeta.subtitle}
                </p>
              </div>

              <DashboardStatsGrid
                orders={orders}
                onNavigate={(section) => setActiveSection(section)}
              />

              <OrdersTableView
                title="Recent Customer Requests"
                subtitle="Click any order row to view customer details, verify payment, or update status."
                orders={orders}
                loading={loadingOrders}
                onSelectOrder={(order) => setSelectedOrderId(order.id)}
              />
            </>
          )}

          {(activeSection === 'all-requests' ||
            activeSection === 'pending-requests' ||
            activeSection === 'payment-verification' ||
            activeSection === 'approved-orders' ||
            activeSection === 'processing-orders' ||
            activeSection === 'completed-orders' ||
            activeSection === 'rejected-orders') && (
            <OrdersTableView
              title={currentMeta.title}
              subtitle={currentMeta.subtitle}
              orders={sectionOrders}
              loading={loadingOrders}
              onSelectOrder={(order) => setSelectedOrderId(order.id)}
            />
          )}

          {activeSection === 'customers' && (
            <CustomersView orders={orders} loading={loadingOrders} />
          )}

          {activeSection === 'sales-reports' && (
            <SalesReportsView orders={orders} />
          )}

          {activeSection === 'website-management' && (
            <WebsiteManagementView adminUser={adminUser} />
          )}

          {activeSection === 'package-management' && <PackageManagementView />}

          {activeSection === 'payment-settings' && (
            <PaymentSettingsView adminUser={adminUser} />
          )}

          {activeSection === 'delivery-notice' && (
            <DeliveryNoticeView adminUser={adminUser} />
          )}

          {activeSection === 'audit-log' && <AuditLogView />}

          {activeSection === 'settings' && (
            <AdminSettingsView adminUser={adminUser} />
          )}
        </main>
      </div>

      <OrderDetailDrawer
        order={selectedOrder}
        adminUser={adminUser}
        messageTemplates={messageTemplates}
        deliveryNotice={deliveryNotice}
        onClose={() => setSelectedOrderId(null)}
      />
    </div>
  );
};
