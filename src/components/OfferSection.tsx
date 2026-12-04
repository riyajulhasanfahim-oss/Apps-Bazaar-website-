import React from 'react';
import {
  ArrowRight,
  Check,
  ShoppingCart,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PackageSelection } from '../data/content';
import { formatBdt } from '../data/orderConfig';
import { useStorefrontConfig } from '../context/StorefrontConfigContext';

interface OfferSectionProps {
  onBuyNow: (selection: PackageSelection) => void;
}

export const OfferSection: React.FC<OfferSectionProps> = ({ onBuyNow }) => {
  const {
    featuredPackage,
    startingPriceFormatted,
    oldPriceFormatted,
    deliveryNotice,
  } = useStorefrontConfig();

  const featuredPrice = formatBdt(featuredPackage.priceAmount);

  return (
    <section
      id="offer"
      className="py-12 sm:py-20 bg-white border-y border-[#F6E1EC]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-8 sm:mb-12">
          <p className="text-xs sm:text-sm font-semibold text-[#C20058] mb-2">
            Special Launch Offer
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D1438] [text-wrap:balance]">
            Complete Package Only{' '}
            <span className="text-[#E60067] tabular-nums">
              {startingPriceFormatted}
            </span>{' '}
            <span className="text-lg sm:text-2xl font-bold text-[#8A91B0] line-through decoration-2 tabular-nums">
              {oldPriceFormatted}
            </span>
          </h2>
          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#4A5275]">
            Branded Android App + Multiplayer Ludo Website in one simple plan.
          </p>
        </div>

        {/* Single Package Offer Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl navy-card-gradient text-white shadow-[0_28px_64px_-24px_rgba(13,20,56,0.5)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Price Column */}
            <div className="lg:col-span-5 p-5 sm:p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/12">
              <div>
                <p className="text-xs font-semibold text-[#FF7AB6] tracking-wide">
                  All-in-One Plan &middot; 40% OFF
                </p>
                <h3 className="mt-1.5 sm:mt-2 font-display text-xl sm:text-3xl font-extrabold leading-tight">
                  {featuredPackage.name}
                </h3>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  {featuredPackage.description}
                </p>

                {featuredPackage.imageUrl && (
                  <img
                    src={featuredPackage.imageUrl}
                    alt={featuredPackage.name}
                    referrerPolicy="no-referrer"
                    className="mt-4 h-28 w-full rounded-2xl object-cover border border-white/15"
                  />
                )}

                <div className="mt-5 sm:mt-7 pt-5 sm:pt-6 border-t border-white/12">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-white/70">
                      Regular Price:
                    </span>
                    <span className="font-display text-base sm:text-lg font-bold text-white/60 line-through decoration-2 decoration-[#FF69AE] tabular-nums">
                      {oldPriceFormatted}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2.5 sm:gap-3">
                    <span className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#FFC700] tabular-nums leading-none">
                      {featuredPrice}
                    </span>
                    <span className="text-sm font-medium text-white/70">
                      BDT
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-white/75">
                    One-time setup package
                    {deliveryNotice.enabled && deliveryNotice.estimatedTime
                      ? ` · Setup in ${deliveryNotice.estimatedTime}`
                      : ' · Fast delivery'}
                  </p>
                </div>
              </div>

              <div className="mt-6 sm:mt-8">
                <button
                  type="button"
                  onClick={() =>
                    onBuyNow({
                      packageId: featuredPackage.id,
                      name: featuredPackage.name,
                      price: featuredPrice,
                      source: 'Offer Card CTA',
                    })
                  }
                  className="w-full min-h-[50px] inline-flex items-center justify-center gap-2.5 rounded-full pink-cta-gradient px-6 py-3.5 sm:py-4 text-base font-bold text-white glow-pink transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC700]"
                >
                  <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                  <span>Advance Now &mdash; {featuredPrice}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-white/70">
                  <ShieldCheck
                    className="w-4 h-4 text-[#FF69AE] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Manual payment verification &amp; guided setup</span>
                </p>
              </div>
            </div>

            {/* Package Deliverables Column */}
            <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-center">
              <h4 className="font-display text-base sm:text-lg font-bold text-white mb-4 sm:mb-5">
                What&apos;s Included in Your Package
              </h4>
              <ul className="space-y-3.5">
                {featuredPackage.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm sm:text-[15px] text-white/90"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E60067] text-white">
                      <Check
                        className="w-3.5 h-3.5 stroke-[2.6]"
                        aria-hidden="true"
                      />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
