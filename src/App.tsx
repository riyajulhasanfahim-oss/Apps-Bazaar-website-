/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Megaphone, Search, ShoppingCart } from 'lucide-react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OfferSection } from './components/OfferSection';
import { FeaturesSection } from './components/FeaturesSection';
import { SmmPanelPreview } from './components/SmmPanelPreview';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ReviewsSection } from './components/ReviewsSection';
import { FaqSection } from './components/FaqSection';
import { FinalOfferSection } from './components/FinalOfferSection';
import { Footer } from './components/Footer';
import { OrderCheckoutPage } from './components/order/OrderCheckoutPage';
import { OrderTrackingPage } from './components/order/OrderTrackingPage';
import { AdminPortal } from './components/admin/AdminPortal';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  StorefrontConfigProvider,
  useStorefrontConfig,
} from './context/StorefrontConfigContext';
import { PackageSelection } from './data/content';

type AppView = 'home' | 'checkout' | 'track' | 'admin';

function resolveInitialView(): AppView {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/admin' || path.startsWith('/admin/') || hash === '#admin') {
    return 'admin';
  }
  if (path === '/track' || path.startsWith('/track/') || hash === '#track') {
    return 'track';
  }
  return 'home';
}

function AppsBazaarRouter() {
  const { websiteConfig, featuredPackage } = useStorefrontConfig();
  const [activeView, setActiveView] = useState<AppView>(() =>
    resolveInitialView()
  );
  const [checkoutPackageId, setCheckoutPackageId] = useState<
    string | undefined
  >(undefined);
  const [trackInitialRequestId, setTrackInitialRequestId] = useState<string>('');

  useEffect(() => {
    const syncRoute = () => {
      const next = resolveInitialView();
      if (next === 'admin') {
        setActiveView('admin');
      } else if (next === 'track') {
        setActiveView('track');
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const handleBuyNow = (selection: PackageSelection) => {
    setCheckoutPackageId(selection.packageId || featuredPackage.id);
    setActiveView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTrackOrder = (prefillRequestId?: string) => {
    setTrackInitialRequestId(prefillRequestId || '');
    setActiveView('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackHome = () => {
    if (
      window.location.hash === '#admin' ||
      window.location.hash === '#track'
    ) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeView === 'admin') {
    return <AdminPortal onBackHome={handleBackHome} />;
  }

  if (activeView === 'track') {
    return (
      <OrderTrackingPage
        initialRequestId={trackInitialRequestId}
        onBackHome={handleBackHome}
        onStartOrder={() =>
          handleBuyNow({
            packageId: featuredPackage.id,
            name: featuredPackage.name,
            price: `৳${featuredPackage.priceAmount.toLocaleString('en-US')}`,
            source: 'Order Tracker CTA',
          })
        }
      />
    );
  }

  if (activeView === 'checkout') {
    return (
      <OrderCheckoutPage
        initialPackageId={checkoutPackageId}
        onBackHome={handleBackHome}
        onTrackOrder={(reqId) => handleOpenTrackOrder(reqId)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FC] text-[#0D1438]">
      {websiteConfig.announcementNotice.trim() && (
        <div className="bg-[#0D1438] text-white px-4 py-2.5 text-center border-b border-[#E60067]/40">
          <div className="mx-auto max-w-6xl flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold">
            <Megaphone
              className="w-4 h-4 text-[#FF69AE] shrink-0"
              aria-hidden="true"
            />
            <span>{websiteConfig.announcementNotice}</span>
          </div>
        </div>
      )}

      <Header
        onBuyNow={handleBuyNow}
        onTrackOrder={() => handleOpenTrackOrder()}
      />

      <main className="flex-1">
        <HeroSection onBuyNow={handleBuyNow} />
        <OfferSection onBuyNow={handleBuyNow} />
        <FeaturesSection />
        <SmmPanelPreview onBuyNow={handleBuyNow} />
        <HowItWorksSection />
        <ReviewsSection />
        <FaqSection />
        <FinalOfferSection onBuyNow={handleBuyNow} />
      </main>

      <Footer
        onOpenAdmin={handleOpenAdmin}
        onTrackOrder={() => handleOpenTrackOrder()}
      />

      {/* Thumb-Friendly Mobile Bottom Action Bar (hidden on sm+ desktop/tablet) */}
      <div className="fixed bottom-0 inset-x-0 z-30 sm:hidden bg-white/95 backdrop-blur-md border-t border-[#F2D5E5] px-3 pt-2 pb-safe shadow-[0_-8px_24px_-12px_rgba(13,20,56,0.18)]">
        <div className="mx-auto max-w-md flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleOpenTrackOrder()}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E7CEDC] bg-white px-4 py-2 text-xs font-bold text-[#0D1438] active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-[#E60067]" aria-hidden="true" />
            <span>Track</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleBuyNow({
                packageId: featuredPackage.id,
                name: featuredPackage.name,
                price: `৳${featuredPackage.priceAmount.toLocaleString('en-US')}`,
                source: 'Mobile Sticky Bottom CTA',
              })
            }
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-4 py-2 text-sm font-bold text-white glow-pink active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Advance Now &mdash; ৳
              {featuredPackage.priceAmount.toLocaleString('en-US')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontConfigProvider>
        <AppsBazaarRouter />
      </StorefrontConfigProvider>
    </ErrorBoundary>
  );
}
