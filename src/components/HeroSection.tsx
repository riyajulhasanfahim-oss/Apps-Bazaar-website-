import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  Layers,
  Play,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  HERO_HIGHLIGHTS,
  PackageSelection,
  QUICK_BENEFITS,
} from '../data/content';
import { useStorefrontConfig } from '../context/StorefrontConfigContext';

interface HeroSectionProps {
  onBuyNow: (selection: PackageSelection) => void;
}

const HERO_PHONE_SCREEN_ASSET =
  '/assets/aistudio/file_00000000db848211af5bc018f3a4ab3f_1272eff2.png';

const BENEFIT_ICONS = [Zap, ShieldCheck, Sparkles, Headphones, Layers, Smartphone];

export const HeroSection: React.FC<HeroSectionProps> = ({ onBuyNow }) => {
  const {
    websiteConfig,
    featuredPackage,
    startingPriceFormatted,
    oldPriceFormatted,
  } = useStorefrontConfig();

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
              <div className="relative mx-auto rounded-[42px] bg-[#0D1438] p-2.5 sm:p-3 shadow-[0_32px_70px_-20px_rgba(13,20,56,0.45)] ring-1 ring-white/20">
                {/* Inner Screen displaying uploaded Apps Bazaar mobile design */}
                <div className="overflow-hidden rounded-[32px] bg-white">
                  <img
                    src={HERO_PHONE_SCREEN_ASSET}
                    alt={`${websiteConfig.websiteName} SMM Panel Mobile App Preview`}
                    className="block w-full h-auto"
                  />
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
