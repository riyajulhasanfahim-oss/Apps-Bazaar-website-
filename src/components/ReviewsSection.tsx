import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DEMO_REVIEWS } from '../data/content';

export const ReviewsSection: React.FC = () => {
  const [startIndex, setStartIndex] = useState(0);
  const total = DEMO_REVIEWS.length;

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % total);
  };

  // Show 3 cards on desktop in cyclic order, 1 active card on mobile
  const visibleDesktopCards = [0, 1, 2].map(
    (offset) => DEMO_REVIEWS[(startIndex + offset) % total]
  );

  return (
    <section
      id="reviews"
      className="py-12 sm:py-22 bg-gradient-to-b from-[#FFF5FA] via-[#FFF9FC] to-white border-t border-[#F6E1EC]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#C20058] mb-2">
              Customer Reviews
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D1438] [text-wrap:balance]">
              What Our Customers Say
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#575F82]">
              Trusted by SMM panel owners and digital entrepreneurs across Bangladesh.
            </p>
          </div>

          {/* Slider Navigation Buttons */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-[#EED0E2] text-[#0D1438] hover:border-[#E60067] hover:bg-[#E60067] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
              aria-label="Previous review"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="flex h-11 w-11 items-center justify-center rounded-full pink-cta-gradient text-white glow-pink hover:opacity-95 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
              aria-label="Next review"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop 3-Card Carousel View */}
        <div className="hidden md:grid md:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleDesktopCards.map((review) => (
              <motion.article
                key={review.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between rounded-2xl bg-white border border-[#F2D7E6] p-6 shadow-[0_14px_34px_-22px_rgba(230,0,103,0.22)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className="flex items-center gap-0.5 text-[#F59E0B]"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-[#FBBF24] text-[#F59E0B]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verified Buyer</span>
                    </span>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#2C3459]">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F6E4EE] flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFE0F0] to-[#FFF2F8] border border-[#F1C7DE] font-display text-sm font-extrabold text-[#C20058]"
                    aria-hidden="true"
                  >
                    {review.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#0D1438] truncate">
                      {review.placeholderName}
                    </p>
                    <p className="text-xs text-[#646B8E] truncate">
                      {review.placeholderRole}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* Mobile 1-Card Swipeable Slider View */}
        <div className="md:hidden">
          <AnimatePresence mode="wait" initial={false}>
            {(() => {
              const current = DEMO_REVIEWS[startIndex];
              return (
                <motion.article
                  key={current.id}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -45) handleNext();
                    else if (info.offset.x > 45) handlePrev();
                  }}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl bg-white border border-[#F2D7E6] p-5 shadow-[0_14px_34px_-22px_rgba(230,0,103,0.22)] touch-pan-y cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div
                      className="flex items-center gap-0.5 text-[#F59E0B]"
                      aria-label={`${current.rating} out of 5 stars`}
                    >
                      {Array.from({ length: current.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-[#FBBF24] text-[#F59E0B]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verified Buyer</span>
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#2C3459]">
                    &ldquo;{current.quote}&rdquo;
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#F6E4EE] flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFE0F0] to-[#FFF2F8] border border-[#F1C7DE] font-display text-sm font-extrabold text-[#C20058]"
                      aria-hidden="true"
                    >
                      {current.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#0D1438] truncate">
                        {current.placeholderName}
                      </p>
                      <p className="text-xs text-[#646B8E] truncate">
                        {current.placeholderRole}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })()}
          </AnimatePresence>
          <p className="mt-2.5 text-center text-[11px] font-medium text-[#7A81A3]">
            Swipe left or right to browse reviews
          </p>
        </div>

        {/* Pagination Dots with >=44px touch targets */}
        <div
          className="mt-4 sm:mt-8 flex items-center justify-center gap-1"
          role="tablist"
          aria-label="Review slides"
        >
          {DEMO_REVIEWS.map((review, index) => {
            const active = index === startIndex;
            return (
              <button
                key={review.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View review ${index + 1}`}
                onClick={() => setStartIndex(index)}
                className="flex min-h-[44px] min-w-[36px] items-center justify-center cursor-pointer"
              >
                <span
                  className={`block h-2.5 rounded-full transition-all duration-200 ${
                    active
                      ? 'w-7 bg-[#E60067]'
                      : 'w-2.5 bg-[#E60067]/25 hover:bg-[#E60067]/50'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
