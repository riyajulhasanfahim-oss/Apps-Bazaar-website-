import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Menu,
  PlusCircle,
  Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  BRAND,
  PackageSelection,
  PlatformItem,
  SMM_PLATFORMS,
} from '../data/content';
import { PlatformIcon } from './SocialIcons';
import { BRAND_LOGO_ASSET } from './BrandLogo';

interface SmmPanelPreviewProps {
  onBuyNow: (selection: PackageSelection) => void;
}

type MobileScreenTab = 'panel' | 'dashboard' | 'transactions';

const SAMPLE_TRANSACTIONS = [
  { label: 'Wallet Top-up', meta: 'Manual · Verified', amount: '+৳500.00', positive: true },
  { label: 'Instagram Order', meta: '1K Likes · Demo', amount: '-৳35.00', positive: false },
  { label: 'YouTube Order', meta: '1K Views · Demo', amount: '-৳140.00', positive: false },
  { label: 'Wallet Top-up', meta: 'Manual · Verified', amount: '+৳300.00', positive: true },
];

export const SmmPanelPreview: React.FC<SmmPanelPreviewProps> = ({ onBuyNow }) => {
  const [selectedPlatformId, setSelectedPlatformId] =
    useState<PlatformItem['id']>('instagram');
  const [mobileScreen, setMobileScreen] = useState<MobileScreenTab>('panel');
  const [walletDemoNote, setWalletDemoNote] = useState(false);

  const selectedPlatform =
    SMM_PLATFORMS.find((p) => p.id === selectedPlatformId) ?? SMM_PLATFORMS[0];

  return (
    <section
      id="preview"
      className="relative overflow-hidden py-12 sm:py-24 bg-gradient-to-b from-white via-[#FFF3F9] to-white border-y border-[#F6E1EC]"
    >
      <div
        className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 h-96 w-96 rounded-full bg-[#FF2485]/12 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-9 sm:gap-12 lg:gap-10">
          {/* Left Column: Copy & Platform Overview */}
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-semibold text-[#C20058] mb-2">
              SMM Panel Preview &middot; Interactive UI
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D1438] leading-tight [text-wrap:balance]">
              Powerful SMM Panel Built Inside{' '}
              <span className="bg-gradient-to-r from-[#FF2485] to-[#C20058] bg-clip-text text-transparent">
                Apps Bazaar
              </span>
            </h2>
            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-[#4A5275] leading-relaxed">
              Give your customers a clean, modern mobile dashboard where they
              can explore services across major social platforms, check rates,
              and track wallet transactions effortlessly.
            </p>

            {/* Interactive Platform Quick Selector Legend (horizontal swipe strip on mobile) */}
            <div className="mt-5 sm:mt-6">
              <p className="text-xs font-semibold text-[#646B8E] mb-2.5">
                Tap any platform to preview sample demo services in the phone:
              </p>
              <div className="flex sm:flex-wrap gap-2 overflow-x-auto pb-1.5 -mx-4 px-4 sm:mx-0 sm:px-0 sm:overflow-visible no-scrollbar">
                {SMM_PLATFORMS.map((platform) => {
                  const active = platform.id === selectedPlatform.id;
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => {
                        setSelectedPlatformId(platform.id);
                        setMobileScreen('panel');
                      }}
                      className={`min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 rounded-xl px-3.5 sm:px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#E60067] ${
                        active
                          ? 'bg-[#0D1438] text-white shadow-sm'
                          : 'bg-white border border-[#F0D5E4] text-[#1D244B] hover:border-[#E60067]'
                      }`}
                    >
                      <PlatformIcon platform={platform.id} className="w-3.5 h-3.5" />
                      <span>{platform.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <ul className="mt-6 space-y-2.5">
              {[
                'Instagram, Facebook, YouTube, TikTok, Telegram & LinkedIn ready',
                'Clean BDT pricing display & instant category browsing',
                'Dedicated user wallet balance and transaction log screens',
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm font-medium text-[#1D244B]"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#E60067] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 sm:mt-8">
              <button
                type="button"
                onClick={() =>
                  onBuyNow({
                    name: BRAND.product,
                    price: BRAND.startingPrice,
                    source: 'SMM Panel Preview CTA',
                  })
                }
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full pink-cta-gradient px-7 py-3.5 text-sm sm:text-base font-bold text-white glow-pink transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
              >
                <span>Order Your SMM Panel</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Column: 3-Phone Showcase (Desktop) & Tabbed Phone (Mobile) */}
          <div className="lg:col-span-7">
            {/* Mobile screen switcher (visible below xl) */}
            <div className="flex xl:hidden justify-center mb-5">
              <div
                className="grid grid-cols-3 w-full max-w-[340px] sm:w-auto sm:inline-flex items-center gap-1 rounded-xl bg-white border border-[#F2D5E5] p-1 shadow-xs"
                role="tablist"
                aria-label="Mobile preview screens"
              >
                {(
                  [
                    { id: 'panel', label: 'SMM Panel' },
                    { id: 'dashboard', label: 'Dashboard' },
                    { id: 'transactions', label: 'Transactions' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={mobileScreen === tab.id}
                    onClick={() => setMobileScreen(tab.id)}
                    className={`min-h-[40px] px-2.5 sm:px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      mobileScreen === tab.id
                        ? 'bg-[#0D1438] text-white'
                        : 'text-[#4B5377] hover:text-[#0D1438]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex items-center justify-center py-2">
              {/* LEFT SIDE PHONE: Dashboard Overview (Visible on xl+ or when 'dashboard' selected on mobile) */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`${
                  mobileScreen === 'dashboard' ? 'block' : 'hidden xl:block'
                } w-full max-w-[290px] xl:w-[215px] xl:-mr-8 xl:z-10 xl:-rotate-6 xl:translate-y-4 shrink-0`}
              >
                <div className="rounded-[34px] bg-[#0D1438] p-2.5 shadow-[0_24px_50px_-20px_rgba(13,20,56,0.45)] ring-1 ring-white/15">
                  <div className="overflow-hidden rounded-[26px] bg-white">
                    <div className="bg-[#0D1438] px-4 py-3.5 text-white flex items-center justify-between">
                      <span className="font-display text-sm font-bold">Dashboard</span>
                      <Menu className="w-4 h-4 text-white/75" aria-hidden="true" />
                    </div>
                    <div className="p-3.5 space-y-3 bg-[#FFFBFD]">
                      <div className="rounded-2xl bg-gradient-to-br from-[#F0F7FF] to-[#FFF2F8] border border-[#EED7E5] p-3">
                        <p className="text-[10px] font-semibold text-[#60688C]">
                          Sample Balance
                        </p>
                        <p className="font-display text-lg font-extrabold text-[#0D1438] tabular-nums">
                          ৳12,450.00
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl bg-white border border-[#F2DCE8] p-2.5">
                          <p className="text-[10px] text-[#666E91]">Orders</p>
                          <p className="font-display text-sm font-extrabold text-[#0D1438] tabular-nums">
                            348
                          </p>
                        </div>
                        <div className="rounded-xl bg-white border border-[#F2DCE8] p-2.5">
                          <p className="text-[10px] text-[#666E91]">Services</p>
                          <p className="font-display text-sm font-extrabold text-[#E60067] tabular-nums">
                            6 Apps
                          </p>
                        </div>
                      </div>
                      <div className="rounded-xl bg-white border border-[#F2DCE8] p-2.5">
                        <p className="text-[10px] font-semibold text-[#5C6488] mb-2">
                          Order Activity (Demo)
                        </p>
                        <div className="flex items-end gap-1.5 h-16" aria-hidden="true">
                          {[35, 52, 46, 70, 62, 85, 95].map((h, i) => (
                            <div
                              key={i}
                              style={{ height: `${h}%` }}
                              className="flex-1 rounded-t bg-gradient-to-t from-[#E60067] to-[#FF6CB0]"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* CENTER HERO PHONE: Interactive SMM Panel User Dashboard */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`${
                  mobileScreen === 'panel' ? 'block' : 'hidden xl:block'
                } relative z-20 w-full max-w-[310px] sm:max-w-[320px] shrink-0`}
              >
                <div className="rounded-[40px] bg-[#0D1438] p-3 shadow-[0_32px_72px_-20px_rgba(13,20,56,0.52)] ring-2 ring-[#E60067]/25">
                  {/* Phone Notch */}
                  <div className="mx-auto mb-2 flex justify-center">
                    <div className="h-4 w-24 rounded-full bg-[#060A1E]" />
                  </div>

                  {/* Screen */}
                  <div className="overflow-hidden rounded-[30px] bg-white">
                    {/* App Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#F5E0EB] bg-[#FFF9FC]">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#061439] ring-1 ring-[#0094FF]/35 shrink-0">
                          <img
                            src={BRAND_LOGO_ASSET}
                            alt=""
                            className="w-full h-full object-cover scale-[1.06]"
                          />
                        </span>
                        <div>
                          <p className="font-display text-xs font-extrabold text-[#0D1438] leading-none">
                            Apps Bazaar
                          </p>
                          <p className="text-[10px] font-semibold text-[#C20058] mt-0.5 leading-none">
                            SMM Panel
                          </p>
                        </div>
                      </div>
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white border border-[#F1D5E4] text-[#0D1438]"
                        aria-hidden="true"
                      >
                        <Bell className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    {/* Dashboard Body */}
                    <div className="p-3.5 space-y-3.5">
                      {/* Dark Navy Promo Banner inside phone */}
                      <div className="rounded-2xl navy-card-gradient p-3.5 text-white">
                        <p className="font-display text-sm font-bold leading-snug">
                          Grow Your Social Media Presence Today
                        </p>
                        <p className="mt-1 text-[11px] text-white/75">
                          Select any platform below to preview sample services.
                        </p>
                      </div>

                      {/* 6 Popular Platforms Grid */}
                      <div>
                        <p className="text-[11px] font-bold text-[#0D1438] mb-2">
                          Popular Platforms
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {SMM_PLATFORMS.map((platform) => {
                            const isSelected = platform.id === selectedPlatform.id;
                            return (
                              <button
                                key={platform.id}
                                type="button"
                                onClick={() => setSelectedPlatformId(platform.id)}
                                className={`flex flex-col items-center justify-center rounded-xl p-2 text-center transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E60067] ${
                                  isSelected
                                    ? 'bg-[#FFF0F7] ring-2 ring-[#E60067] shadow-xs'
                                    : 'bg-[#F9FAFC] border border-[#ECEEF5] hover:border-[#E60067]/40'
                                }`}
                              >
                                <span
                                  className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${platform.accentBg} text-white mb-1`}
                                >
                                  <PlatformIcon
                                    platform={platform.id}
                                    className="w-4 h-4"
                                  />
                                </span>
                                <span className="text-[10px] font-bold text-[#0D1438] leading-tight whitespace-nowrap">
                                  {platform.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Live Service Preview for Selected Platform */}
                      <div className="rounded-2xl bg-[#FFF9FC] border border-[#F3DCE9] p-2.5">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold text-[#0D1438]">
                            {selectedPlatform.name} Sample Rates
                          </span>
                          <span className="text-[10px] font-semibold text-[#C20058]">
                            Demo UI
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {selectedPlatform.services.map((service) => (
                            <div
                              key={service.name}
                              className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 border border-[#F5E4EE]"
                            >
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-[#0D1438] truncate">
                                  {service.name}
                                </p>
                                <p className="text-[10px] text-[#6A7194]">
                                  {service.delivery}
                                </p>
                              </div>
                              <span className="text-[11px] font-extrabold text-[#E60067] tabular-nums whitespace-nowrap shrink-0">
                                {service.rate}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Bottom Wallet Balance Card */}
                      <div className="rounded-2xl bg-gradient-to-r from-[#5C24FF] via-[#7B1FE6] to-[#C20058] p-3 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                              <Wallet className="w-4 h-4 text-[#FFC700]" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-[10px] text-white/80 leading-none">
                                Demo Balance
                              </p>
                              <p className="font-display text-sm font-extrabold tabular-nums mt-0.5 leading-none">
                                ৳0.00
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setWalletDemoNote((v) => !v)}
                            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#0D1438] hover:bg-[#FFF0F7] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <PlusCircle className="w-3.5 h-3.5 text-[#E60067]" aria-hidden="true" />
                            <span>Add Funds</span>
                          </button>
                        </div>
                        {walletDemoNote && (
                          <p className="mt-2 pt-2 border-t border-white/15 text-[10px] text-white/90">
                            Preview only — your live app supports manual bKash,
                            Nagad, or Rocket fund verification.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* RIGHT SIDE PHONE: Transactions Log (Visible on xl+ or when 'transactions' selected on mobile) */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`${
                  mobileScreen === 'transactions' ? 'block' : 'hidden xl:block'
                } w-full max-w-[290px] xl:w-[215px] xl:-ml-8 xl:z-10 xl:rotate-6 xl:translate-y-4 shrink-0`}
              >
                <div className="rounded-[34px] bg-[#0D1438] p-2.5 shadow-[0_24px_50px_-20px_rgba(13,20,56,0.45)] ring-1 ring-white/15">
                  <div className="overflow-hidden rounded-[26px] bg-white">
                    <div className="bg-[#0D1438] px-4 py-3.5 text-white flex items-center justify-between">
                      <span className="font-display text-sm font-bold">
                        Transactions
                      </span>
                      <Menu className="w-4 h-4 text-white/75" aria-hidden="true" />
                    </div>
                    <div className="p-3 space-y-2 bg-[#FFFBFD]">
                      {SAMPLE_TRANSACTIONS.map((tx, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#F3DCE8] px-2.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-[#0D1438] truncate">
                              {tx.label}
                            </p>
                            <p className="text-[10px] text-[#6A7194] truncate">
                              {tx.meta}
                            </p>
                          </div>
                          <span
                            className={`text-[11px] font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                              tx.positive ? 'text-[#059669]' : 'text-[#0D1438]'
                            }`}
                          >
                            {tx.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
