import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Headphones,
  LayoutDashboard,
  Layers,
  Play,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';
import {
  HERO_HIGHLIGHTS,
  PackageSelection,
  QUICK_BENEFITS,
} from '../data/content';
import { useStorefrontConfig } from '../context/StorefrontConfigContext';

interface HeroSectionProps {
  onBuyNow: (selection: PackageSelection) => void;
}

const PHONE_TILES = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    color: 'text-[#2563EB] bg-[#EFF6FF]',
    metricTitle: 'Sample Daily Orders',
    metricValue: '128',
    bars: [36, 48, 42, 66, 78, 92],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    color: 'text-[#D97706] bg-[#FFFBEB]',
    metricTitle: 'Monthly Growth View',
    metricValue: '+42%',
    bars: [28, 40, 58, 62, 82, 96],
  },
  {
    id: 'services',
    label: 'Services',
    icon: Layers,
    color: 'text-[#E60067] bg-[#FFF0F7]',
    metricTitle: 'Active Platforms',
    metricValue: '6 Apps',
    bars: [55, 65, 70, 76, 85, 90],
  },
  {
    id: 'support',
    label: 'Support',
    icon: Headphones,
    color: 'text-[#0284C7] bg-[#F0F9FF]',
    metricTitle: 'Quick Ticket View',
    metricValue: 'Ready',
    bars: [44, 52, 60, 54, 72, 80],
  },
  {
    id: 'alerts',
    label: 'Alerts',
    icon: Bell,
    color: 'text-[#DC2626] bg-[#FEF2F2]',
    metricTitle: 'Order Updates',
    metricValue: 'Instant',
    bars: [50, 62, 58, 74, 80, 88],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    color: 'text-[#4F46E5] bg-[#EEF2FF]',
    metricTitle: 'Brand Controls',
    metricValue: 'Custom',
    bars: [40, 48, 55, 68, 74, 84],
  },
] as const;

const BENEFIT_ICONS = [Zap, ShieldCheck, Sparkles, Headphones, Layers, Smartphone];

export const HeroSection: React.FC<HeroSectionProps> = ({ onBuyNow }) => {
  const {
    websiteConfig,
    featuredPackage,
    startingPriceFormatted,
    oldPriceFormatted,
  } = useStorefrontConfig();
  const [activeTileId, setActiveTileId] = useState<(typeof PHONE_TILES)[number]['id']>('dashboard');
  const activeTile =
    PHONE_TILES.find((tile) => tile.id === activeTileId) ?? PHONE_TILES[0];

  const renderHighlightedHeadline = () => {
    const headline = websiteConfig.heroHeadline.trim();
    const brand = websiteConfig.websiteName.trim();
    const idx = brand
      ? headline.toLowerCase().indexOf(brand.toLowerCase())
      : -1;
    if (idx === -1) return headline;

    const before = headline.slice(0, idx);
    const match = headline.slice(idx, idx + brand.length);
    const after = headline.slice(idx + brand.length);

    return (
      <>
        {before}
        <span className="bg-gradient-to-r from-[#FF2485] via-[#E60067] to-[#B80052] bg-clip-text text-transparent">
          {match}
        </span>
        {after}
      </>
    );
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden hero-mesh pt-6 pb-12 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      {/* Optional Admin-Configured Homepage Banner Backdrop */}
      {websiteConfig.bannerImageUrl && (
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.09]"
          aria-hidden="true"
        >
          <img
            src={websiteConfig.bannerImageUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Subtle decorative glow accents */}
      <div
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#FF2485]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-20 -left-24 h-72 w-72 rounded-full bg-[#E60067]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-9 sm:gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Headline, Value Proposition, Highlights, CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <h1 className="font-display font-extrabold tracking-tight text-[#0D1438] leading-[1.08] [text-wrap:balance] text-[clamp(2rem,7.2vw,3.75rem)]">
              {renderHighlightedHeadline()}
            </h1>

            <p className="mt-3 sm:mt-4 max-w-lg text-[15px] sm:text-lg leading-snug text-[#3B4266]">
              {websiteConfig.heroDescription.length > 95
                ? 'Fast, secure SMM Panel Android App & Website — ready to launch.'
                : websiteConfig.heroDescription}
            </p>

            {/* Compact feature highlights */}
            <ul className="mt-4 sm:mt-5 grid grid-cols-2 gap-x-3 gap-y-2 max-w-md">
              {HERO_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-[13px] sm:text-sm font-semibold text-[#1D244B]"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#E60067] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Old Price ৳3,000 Strikethrough -> Now Only ৳1,400 */}
            <div className="mt-5 sm:mt-6 inline-flex flex-wrap items-center gap-3 sm:gap-5 rounded-2xl bg-gradient-to-r from-[#B80052] via-[#E60067] to-[#FF2485] px-4 py-3 sm:px-5 sm:py-3.5 text-white shadow-[0_16px_34px_-16px_rgba(230,0,103,0.6)]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                  Old Price
                </p>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white/90 line-through decoration-2 decoration-[#FFC700] tabular-nums leading-tight">
                  {oldPriceFormatted}
                </p>
              </div>
              <div className="h-9 w-px bg-white/25" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFE27A]">
                  Now Only
                </p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#FFC700] tabular-nums leading-tight">
                  {startingPriceFormatted}
                </p>
              </div>
              <span className="ml-1 rounded-xl bg-[#FFC700] px-2.5 py-1 font-display text-xs font-extrabold text-[#0D1438] leading-tight">
                53% OFF
              </span>
            </div>

            {/* CTA Buttons */}
            <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-3.5">
              <button
                type="button"
                onClick={() =>
                  onBuyNow({
                    packageId: featuredPackage.id,
                    name: featuredPackage.name,
                    price: startingPriceFormatted,
                    source: 'Hero Primary CTA',
                  })
                }
                className="w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2.5 rounded-full pink-cta-gradient px-6 sm:px-7 py-3.5 text-base font-bold text-white glow-pink transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
              >
                <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                <span>Buy Now &mdash; {startingPriceFormatted}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="https://appsbazaar.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2.5 rounded-full border-2 border-[#E60067]/25 bg-white px-6 sm:px-7 py-3.5 text-base font-bold text-[#0D1438] shadow-sm transition-all duration-150 hover:border-[#E60067] hover:bg-[#FFF5FA] hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
              >
                <Play
                  className="w-4 h-4 fill-[#E60067] text-[#E60067]"
                  aria-hidden="true"
                />
                <span>Live Demo</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Interactive Smartphone Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[306px] sm:max-w-[350px]">
              {/* Signature sweeping pink ribbon accent behind smartphone */}
              <div
                className="pointer-events-none absolute -inset-x-6 top-1/2 -translate-y-1/2 h-44 rounded-full bg-gradient-to-r from-[#FF2485]/25 via-[#E60067]/30 to-[#FF6BB0]/25 blur-2xl"
                aria-hidden="true"
              />
              <svg
                viewBox="0 0 420 220"
                fill="none"
                className="pointer-events-none absolute -left-10 -right-10 top-1/2 -translate-y-1/2 w-[calc(100%+5rem)] h-auto opacity-85"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="heroRibbon" x1="0" y1="0" x2="420" y2="220" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FF3A94" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#E60067" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#B80052" stopOpacity="0.85" />
                  </linearGradient>
                </defs>
                <path
                  d="M16 142C70 198 345 198 404 122C424 96 392 48 340 44"
                  stroke="url(#heroRibbon)"
                  strokeWidth="22"
                  strokeLinecap="round"
                  opacity="0.26"
                />
              </svg>

              {/* Smartphone Hardware Frame */}
              <div className="relative mx-auto rounded-[42px] bg-[#0D1438] p-3 shadow-[0_32px_70px_-20px_rgba(13,20,56,0.45)] ring-1 ring-white/20">
                {/* Speaker / Dynamic Notch */}
                <div className="mx-auto mb-2 flex items-center justify-center">
                  <div className="h-5 w-28 rounded-full bg-[#060A1E] flex items-center justify-end pr-3">
                    <span className="h-2 w-2 rounded-full bg-[#1F2A5C]" />
                  </div>
                </div>

                {/* Inner Screen */}
                <div className="overflow-hidden rounded-[32px] bg-gradient-to-b from-[#FFF4FA] via-white to-[#FFF9FC] p-4">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#5B6285] mb-3 px-1">
                    <span className="tabular-nums">9:41</span>
                    <span>SMM App Preview</span>
                    <span>100%</span>
                  </div>

                  {/* App Header inside Phone */}
                  <div className="flex flex-col items-center text-center pb-3 border-b border-[#F5DCE9]">
                    <BrandLogo
                      size="sm"
                      variant="light"
                      websiteName={websiteConfig.websiteName}
                      logoUrl={websiteConfig.logoUrl}
                    />
                    <p className="mt-1.5 text-[11px] font-medium text-[#C20058]">
                      {websiteConfig.tagline}
                    </p>
                  </div>

                  {/* Interactive 6-Tile Dashboard Grid */}
                  <div className="mt-3.5 grid grid-cols-3 gap-2">
                    {PHONE_TILES.map((tile) => {
                      const IconComponent = tile.icon;
                      const isActive = tile.id === activeTile.id;
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => setActiveTileId(tile.id)}
                          className={`flex flex-col items-center justify-center rounded-2xl p-2.5 text-center transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E60067] ${
                            isActive
                              ? 'bg-[#0D1438] text-white shadow-md scale-[1.02]'
                              : 'bg-white border border-[#F3DCE8] text-[#1D244B] hover:border-[#E60067]/50'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-xl mb-1.5 ${
                              isActive ? 'bg-[#E60067] text-white' : tile.color
                            }`}
                          >
                            <IconComponent className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="text-[11px] font-semibold leading-tight whitespace-nowrap">
                            {tile.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Dynamic Growth Chart Card inside Phone */}
                  <div className="mt-3.5 rounded-2xl bg-white border border-[#F4DDE9] p-3.5 shadow-[0_6px_18px_-10px_rgba(230,0,103,0.18)]">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-[11px] font-medium text-[#646B8E]">
                          {activeTile.metricTitle}
                        </p>
                        <p className="font-display text-lg font-extrabold text-[#0D1438] tabular-nums leading-tight">
                          {activeTile.metricValue}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold text-[#E60067]">
                        Interactive UI
                      </span>
                    </div>

                    <div
                      className="flex items-end justify-between gap-2 h-20 pt-2 px-1"
                      aria-hidden="true"
                    >
                      {activeTile.bars.map((height, idx) => (
                        <div
                          key={`${activeTile.id}-${idx}`}
                          className="flex-1 flex flex-col justify-end h-full"
                        >
                          <motion.div
                            key={`${activeTile.id}-bar-${idx}`}
                            initial={{ scaleY: 0.2 }}
                            animate={{ scaleY: 1 }}
                            transition={{
                              duration: 0.3,
                              delay: idx * 0.03,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            style={{
                              height: `${height}%`,
                              transformOrigin: 'bottom',
                            }}
                            className={`w-full rounded-t-md ${
                              idx === activeTile.bars.length - 1
                                ? 'bg-gradient-to-t from-[#B80052] to-[#FF2485]'
                                : 'bg-gradient-to-t from-[#E60067]/75 to-[#FF74B4]/85'
                            }`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Price Strip inside Phone */}
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-[#0D1438] px-3.5 py-2.5 text-white">
                    <span className="text-[11px] font-medium text-white/80">
                      Complete Package
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-[11px] font-semibold text-white/55 line-through">
                        {oldPriceFormatted}
                      </span>
                      <span className="font-display text-sm font-extrabold text-[#FFC700]">
                        {startingPriceFormatted}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Crisp Horizontal Highlights Strip (inspired by reference white bar) */}
        <div className="mt-10 sm:mt-14 lg:mt-16 rounded-2xl bg-white border border-[#F3D8E7] shadow-[0_14px_40px_-20px_rgba(13,20,56,0.12)] p-3.5 sm:p-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-0 lg:divide-x lg:divide-[#F3DCE8]">
            {QUICK_BENEFITS.map((benefit, index) => {
              const IconComp = BENEFIT_ICONS[index] ?? Zap;
              return (
                <div
                  key={benefit.title}
                  className="flex flex-col items-center text-center rounded-xl bg-[#FFFBFD] sm:bg-transparent px-2.5 py-2.5 sm:px-3 sm:py-1"
                >
                  <IconComp
                    className="w-5 h-5 text-[#E60067] mb-1.5 sm:mb-2"
                    aria-hidden="true"
                  />
                  <p className="font-display text-xs sm:text-sm font-bold text-[#0D1438] leading-snug">
                    {benefit.title}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-[#5E6588] leading-snug">
                    {benefit.subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
