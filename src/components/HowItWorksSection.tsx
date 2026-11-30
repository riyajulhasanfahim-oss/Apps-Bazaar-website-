import React from 'react';
import { CreditCard, PackageCheck, Rocket } from 'lucide-react';
import { motion } from 'motion/react';
import { HOW_IT_WORKS_STEPS } from '../data/content';

const STEP_ICONS = [PackageCheck, CreditCard, Rocket];

export const HowItWorksSection: React.FC = () => {
  return (
    <section id="how-it-works" className="py-12 sm:py-22 bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-8 sm:mb-14">
          <p className="text-xs sm:text-sm font-semibold text-[#C20058] mb-2">
            Simple 3-Step Setup
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D1438] [text-wrap:balance]">
            How Apps Bazaar Gets You Live
          </h2>
          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#4A5275]">
            From selecting your package to launching your own SMM Panel App and
            Website, the entire onboarding process stays straightforward.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Subtle connecting gradient line on desktop */}
          <div
            className="pointer-events-none hidden md:block absolute top-11 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-[#FF2485]/20 via-[#E60067]/50 to-[#FF2485]/20"
            aria-hidden="true"
          />

          {HOW_IT_WORKS_STEPS.map((step, index) => {
            const IconComp = STEP_ICONS[index] ?? Rocket;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative flex flex-row md:flex-col items-start md:items-center text-left md:text-center gap-4 md:gap-0 rounded-2xl bg-[#FFF9FC] border border-[#F2D7E6] p-5 sm:p-7 lg:p-8"
              >
                <div className="relative z-10 flex h-12 w-12 md:h-16 md:w-16 shrink-0 items-center justify-center rounded-2xl pink-cta-gradient text-white glow-pink md:mb-5">
                  <IconComp className="w-6 h-6 md:w-7 md:h-7" aria-hidden="true" />
                </div>

                <div className="min-w-0">
                  <span className="inline-block font-display text-xs font-extrabold text-[#C20058] tracking-wide mb-1 md:mb-2 tabular-nums">
                    Step {step.number}
                  </span>

                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D1438]">
                    {step.title}
                  </h3>

                  <p className="mt-1.5 md:mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#4C5477]">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
