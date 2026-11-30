import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS } from '../data/content';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="py-12 sm:py-22 bg-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <p className="text-xs sm:text-sm font-semibold text-[#C20058] mb-2">
            Frequently Asked Questions
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D1438] [text-wrap:balance]">
            Clear Answers Before You Order
          </h2>
          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#4A5275]">
            Everything you should know about the Apps Bazaar SMM Panel App +
            Website package, manual payment process, and delivery.
          </p>
        </div>

        <div className="space-y-3 sm:space-y-3.5">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-colors duration-150 ${
                  isOpen
                    ? 'bg-[#FFF9FC] border-[#E60067]/35 shadow-[0_12px_30px_-20px_rgba(230,0,103,0.25)]'
                    : 'bg-white border-[#F0D7E5] hover:border-[#E60067]/35'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067] rounded-2xl"
                >
                  <span className="font-display text-[15px] sm:text-lg font-bold text-[#0D1438] leading-snug">
                    {item.question}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ${
                      isOpen
                        ? 'bg-[#E60067] text-white rotate-180'
                        : 'bg-[#FFF0F7] text-[#E60067]'
                    }`}
                    aria-hidden="true"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="px-5 sm:px-6 pb-5 pt-0"
                    >
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#454D70] border-t border-[#F4DCE9] pt-4">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
