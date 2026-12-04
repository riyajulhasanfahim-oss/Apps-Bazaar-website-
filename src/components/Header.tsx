import React, { useEffect, useState } from 'react';
import { ArrowRight, Menu, ShoppingCart, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS, PackageSelection } from '../data/content';
import { useStorefrontConfig } from '../context/StorefrontConfigContext';

interface HeaderProps {
  onBuyNow: (selection: PackageSelection) => void;
  onTrackOrder?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onBuyNow, onTrackOrder }) => {
  const { websiteConfig, featuredPackage, startingPriceFormatted } =
    useStorefrontConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleBuyClick = () => {
    setMobileMenuOpen(false);
    onBuyNow({
      packageId: featuredPackage.id,
      name: featuredPackage.name,
      price: startingPriceFormatted,
      source: 'Header CTA',
    });
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#F3D7E6] shadow-[0_6px_24px_-12px_rgba(13,20,56,0.12)]'
          : 'bg-[#FFF3F9]/88 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E60067] rounded-lg min-w-0"
          aria-label={`${websiteConfig.websiteName} Home`}
        >
          <BrandLogo
            variant="light"
            size="md"
            websiteName={websiteConfig.websiteName}
            logoUrl={websiteConfig.logoUrl}
          />
        </a>

        {/* Zone 2: Clean Typography Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-6"
          aria-label="Primary Navigation"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 text-sm font-semibold text-[#1B234A] hover:text-[#E60067] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-0.5 after:w-0 after:bg-[#E60067] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E60067] rounded"
            >
              {item.label}
            </a>
          ))}
          {onTrackOrder && (
            <button
              type="button"
              onClick={onTrackOrder}
              className="relative py-1 text-sm font-semibold text-[#C20058] hover:text-[#E60067] transition-colors whitespace-nowrap shrink-0 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-0.5 after:w-0 after:bg-[#E60067] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E60067] rounded"
            >
              Track Order
            </button>
          )}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Trigger */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleBuyClick}
            className="hidden sm:inline-flex items-center gap-2 rounded-full pink-cta-gradient px-5 py-2.5 text-sm font-bold text-white glow-pink transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            <span>Advance Now</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center w-11 h-11 rounded-xl border border-[#F2D1E3] bg-white text-[#0D1438] hover:border-[#E60067] hover:text-[#E60067] active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu with Backdrop */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-x-0 top-14 sm:top-16 bottom-0 z-30 bg-[#080D26]/40 backdrop-blur-xs md:hidden"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-40 md:hidden border-t border-[#F3D7E6] bg-white shadow-2xl max-h-[calc(100dvh-3.5rem)] overflow-y-auto"
            >
              <nav
                className="mx-auto flex max-w-6xl flex-col px-4 py-3 gap-1"
                aria-label="Mobile Navigation"
              >
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] items-center justify-between rounded-xl px-4 py-3 text-base font-semibold text-[#0D1438] hover:bg-[#FFF2F8] hover:text-[#E60067] active:bg-[#FFE6F2] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4 opacity-50" aria-hidden="true" />
                  </a>
                ))}
                {onTrackOrder && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onTrackOrder();
                    }}
                    className="flex min-h-[48px] items-center justify-between rounded-xl px-4 py-3 text-base font-semibold text-[#C20058] hover:bg-[#FFF2F8] hover:text-[#E60067] active:bg-[#FFE6F2] transition-colors cursor-pointer text-left"
                  >
                    <span>Track Order</span>
                    <ArrowRight className="w-4 h-4 opacity-70" aria-hidden="true" />
                  </button>
                )}
                <div className="pt-3 mt-1.5 border-t border-[#F6E1EC] pb-2">
                  <button
                    type="button"
                    onClick={handleBuyClick}
                    className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-6 py-3.5 text-base font-bold text-white glow-pink active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                    <span>Advance Now — {startingPriceFormatted}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
