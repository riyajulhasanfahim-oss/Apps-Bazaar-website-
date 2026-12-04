import React from 'react';
import {
  Headphones,
  Layers,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FEATURES, FeatureItem } from '../data/content';

const getFeatureIcon = (icon: FeatureItem['icon']) => {
  switch (icon) {
    case 'design':
      return Palette;
    case 'panel':
      return Layers;
    case 'easy':
      return Sparkles;
    case 'secure':
      return ShieldCheck;
    case 'support':
      return Headphones;
    case 'mobile':
      return Smartphone;
  }
};

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="py-12 sm:py-22 bg-[#FFF9FC]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <p className="text-xs sm:text-sm font-semibold text-[#C20058] mb-2">
            Core Capabilities
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0D1438] [text-wrap:balance]">
            Built to Make Your Ludo Game Platform Stand Out
          </h2>
          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#4A5275] leading-relaxed">
            Every detail of Apps Bazaar is crafted for smooth multiplayer
            gameplay, Member &amp; Admin control, and reliability on Android and
            web.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {FEATURES.map((feature, index) => {
            const IconComp = getFeatureIcon(feature.icon);
            return (
              <motion.article
                key={feature.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group relative rounded-2xl bg-white border border-[#F2D7E6] p-5 sm:p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#E60067]/45 hover:shadow-[0_20px_44px_-22px_rgba(230,0,103,0.28)]"
              >
                <div className="flex items-center justify-between mb-4 sm:mb-5">
                  <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[#FFF0F7] text-[#E60067] transition-colors duration-200 group-hover:bg-[#E60067] group-hover:text-white">
                    <IconComp className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-[#7A81A3]">
                    {feature.highlight}
                  </span>
                </div>

                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D1438] group-hover:text-[#C20058] transition-colors">
                  {feature.title}
                </h3>

                <p className="mt-2 sm:mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#4C5477]">
                  {feature.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
