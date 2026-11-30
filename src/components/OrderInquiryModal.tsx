import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND, PackageSelection } from '../data/content';
import { WhatsAppIcon } from './SocialIcons';

interface OrderInquiryModalProps {
  selection: PackageSelection | null;
  onClose: () => void;
}

export const OrderInquiryModal: React.FC<OrderInquiryModalProps> = ({
  selection,
  onClose,
}) => {
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!selection) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selection, onClose]);

  const handleCopyPackageDetails = async () => {
    if (!selection) return;
    const text = `Hi Apps Bazaar! I am interested in ordering the ${selection.name} package (${selection.price}).`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <AnimatePresence>
      {selection && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#080D26]/70 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Dialog Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl border border-[#F2D5E5]"
          >
            {/* Header */}
            <div className="navy-card-gradient px-6 py-5 text-white flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#FF7AB6]">
                  Order Form Integration Ready
                </p>
                <h3
                  id="order-modal-title"
                  className="mt-1 font-display text-xl font-extrabold"
                >
                  {selection.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                aria-label="Close order preview"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between rounded-2xl bg-[#FFF5FA] border border-[#F4D6E6] px-4 py-3.5">
                <div>
                  <p className="text-xs font-medium text-[#60678A]">
                    Selected Starter Price
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[#0D1438] tabular-nums">
                    {selection.price}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#C20058]">
                  One-Time Package
                </span>
              </div>

              <div className="space-y-2 text-sm text-[#434B6E]">
                <p>
                  This <strong>Buy Now</strong> action is cleanly wired and
                  ready to connect to your order &amp; manual payment submission
                  form in the next development phase.
                </p>
                <ul className="pt-1 space-y-1.5 text-xs sm:text-sm text-[#1D244B]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-[#E60067] shrink-0"
                      aria-hidden="true"
                    />
                    <span>Android SMM Panel App + Website included</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-[#E60067] shrink-0"
                      aria-hidden="true"
                    />
                    <span>WhatsApp Placeholder: {BRAND.whatsappPlaceholder}</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyPackageDetails}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-5 py-3 text-sm font-bold text-white glow-pink cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Message Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copy Order Summary</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E7CEDC] bg-white px-5 py-3 text-sm font-bold text-[#0D1438] hover:bg-[#FFF5FA] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Close</span>
                </button>
              </div>

              <p className="flex items-center justify-center gap-1.5 text-xs text-[#646B8E]">
                <ShieldCheck className="w-4 h-4 text-[#E60067]" aria-hidden="true" />
                <span>No payment is charged on this frontend preview</span>
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] ml-0.5" />
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
