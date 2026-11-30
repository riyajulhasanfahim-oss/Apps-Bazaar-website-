import React from 'react';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS } from '../data/content';
import { useStorefrontConfig } from '../context/StorefrontConfigContext';
import { formatWhatsAppUrl } from '../services/orderService';
import { FacebookIcon, WhatsAppIcon, YouTubeIcon } from './SocialIcons';

interface FooterProps {
  onOpenAdmin?: () => void;
  onTrackOrder?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenAdmin,
  onTrackOrder,
}) => {
  const { websiteConfig } = useStorefrontConfig();

  const isWhatsappLive =
    Boolean(websiteConfig.whatsappNumber.trim()) &&
    !websiteConfig.whatsappNumber.toLowerCase().includes('placeholder') &&
    websiteConfig.whatsappNumber.replace(/\D/g, '').length >= 8;

  const hasLiveSocials =
    Boolean(websiteConfig.facebookUrl) ||
    Boolean(websiteConfig.youtubeUrl) ||
    isWhatsappLive;

  return (
    <footer
      id="contact"
      className="bg-[#080D26] text-white border-t border-[#E60067]/30"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-24 sm:pb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
          {/* Brand & Tagline */}
          <div>
            <a
              href="#home"
              className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF2485] rounded-lg"
            >
              <BrandLogo
                variant="dark"
                size="md"
                websiteName={websiteConfig.websiteName}
                logoUrl={websiteConfig.logoUrl}
              />
            </a>
            <p className="mt-2 text-xs sm:text-sm font-medium text-[#FF7AB6]">
              {websiteConfig.tagline}
            </p>
          </div>

          {/* Clean Inline Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/80"
          >
            {NAV_ITEMS.filter((item) => item.href !== '#contact').map(
              (item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="hover:text-[#FF5DA7] transition-colors"
                >
                  {item.label}
                </a>
              )
            )}
            {onTrackOrder && (
              <button
                type="button"
                onClick={onTrackOrder}
                className="hover:text-[#FF5DA7] transition-colors cursor-pointer"
              >
                Track Order
              </button>
            )}
          </nav>

          {/* Show Social Links Only If Actually Configured */}
          {hasLiveSocials && (
            <div className="flex items-center gap-2.5">
              {websiteConfig.facebookUrl && (
                <a
                  href={websiteConfig.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1877F2] text-white hover:opacity-90 transition-opacity"
                  aria-label="Facebook"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
              {websiteConfig.youtubeUrl && (
                <a
                  href={websiteConfig.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF0000] text-white hover:opacity-90 transition-opacity"
                  aria-label="YouTube"
                >
                  <YouTubeIcon className="w-4 h-4" />
                </a>
              )}
              {isWhatsappLive && (
                <a
                  href={formatWhatsAppUrl(
                    websiteConfig.whatsappNumber,
                    `Hello ${websiteConfig.websiteName}, I would like to inquire about your SMM Panel App + Website package.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white hover:opacity-90 transition-opacity"
                  aria-label="WhatsApp"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Clean Bottom Copyright Row */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-white/60">
          <p>{websiteConfig.copyrightText}</p>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="min-h-[36px] inline-flex items-center text-white/55 hover:text-[#FF7AB6] transition-colors cursor-pointer"
            >
              Admin Portal
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
