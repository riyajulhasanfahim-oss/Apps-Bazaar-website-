import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PackageSelection } from '../data/content';
import { useStorefrontConfig } from '../context/StorefrontConfigContext';

interface FinalOfferSectionProps {
  onBuyNow: (selection: PackageSelection) => void;
}

export const FinalOfferSection: React.FC<FinalOfferSectionProps> = ({
  onBuyNow,
}) => {
  const { featuredPackage, startingPriceFormatted, oldPriceFormatted } =
    useStorefrontConfig();

  return (
    <section className="py-10 sm:py-16 bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-3xl pink-banner-gradient px-5 py-7 sm:px-10 sm:py-12 lg:px-12 text-white shadow-[0_26px_60px_-20px_rgba(230,0,103,0.48)]"
        >
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-8">
            {/* Left: Offer Headline + Price */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-white/90 mb-2.5 sm:mb-3">
                <Gift className="w-4 h-4 text-[#FFC700] shrink-0" aria-hidden="true" />
                <span>Limited Time Offer &middot; 40% OFF</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight [text-wrap:balance]">
                Only{' '}
                <span className="text-[#FFC700] tabular-nums">
                  {startingPriceFormatted}
                </span>{' '}
                <span className="text-lg sm:text-xl font-bold text-white/75 line-through decoration-2 tabular-nums">
                  {oldPriceFormatted}
                </span>
              </h2>
              <p className="mt-2 sm:mt-2.5 text-sm sm:text-[15px] text-white/90 leading-relaxed">
                Complete branded Online Multiplayer Ludo App and Website ready to launch.
              </p>
            </div>

            {/* Middle: Quick Included List */}
            <div className="lg:col-span-3 lg:border-l lg:border-white/20 lg:pl-7">
              <ul className="space-y-2 sm:space-y-2.5 text-sm font-semibold text-white">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#FFC700] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Android App + Website</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#FFC700] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Member &amp; Admin Modes</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#FFC700] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Guided Setup Support</span>
                </li>
              </ul>
            </div>

            {/* Right: Prominent High-Contrast Buy Now Button */}
            <div className="lg:col-span-4 flex flex-col items-stretch sm:items-start lg:items-end justify-center">
              <button
                type="button"
                onClick={() =>
                  onBuyNow({
                    packageId: featuredPackage.id,
                    name: featuredPackage.name,
                    price: startingPriceFormatted,
                    source: 'Final Offer Banner CTA',
                  })
                }
                className="w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2.5 rounded-full bg-[#FFC700] hover:bg-[#FFD43B] px-7 py-3.5 sm:py-4 text-base font-extrabold text-[#0D1438] shadow-[0_14px_30px_-10px_rgba(13,20,56,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                <span>Advance Now {startingPriceFormatted}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <p className="mt-3 flex items-center justify-center sm:justify-start gap-1.5 text-xs font-medium text-white/90">
                <ShieldCheck
                  className="w-4 h-4 text-[#FFC700] shrink-0"
                  aria-hidden="true"
                />
                <span>Secure manual payment verification</span>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
