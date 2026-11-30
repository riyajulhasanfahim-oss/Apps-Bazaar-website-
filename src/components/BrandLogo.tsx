import React, { useEffect, useState } from 'react';

export const BRAND_LOGO_ASSET =
  '/assets/aistudio/file_0000000058ec8211bfca5342a013e392_ac812311.png';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  websiteName?: string;
  logoUrl?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  websiteName = 'Apps Bazaar',
  logoUrl = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const resolvedLogoSrc = logoUrl.trim() || BRAND_LOGO_ASSET;
  const isDefaultBadge = resolvedLogoSrc === BRAND_LOGO_ASSET;

  useEffect(() => {
    setImgError(false);
  }, [resolvedLogoSrc]);

  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8 sm:w-9 sm:h-9',
    lg: 'w-10 h-10',
  };

  const textSizes = {
    sm: 'text-base sm:text-lg',
    md: 'text-lg sm:text-xl',
    lg: 'text-xl sm:text-2xl',
  };

  const trimmedName = websiteName.trim() || 'Apps Bazaar';
  const words = trimmedName.split(/\s+/);
  const firstPart = words.length > 1 ? words.slice(0, -1).join(' ') : '';
  const highlightPart = words.length > 1 ? words[words.length - 1] : trimmedName;

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${iconSizes[size]} relative inline-flex items-center justify-center shrink-0 overflow-hidden rounded-full ${
          isDefaultBadge
            ? 'ring-1 ring-[#0094FF]/30 shadow-[0_4px_12px_-3px_rgba(0,115,255,0.35)] bg-[#061439]'
            : ''
        }`}
        aria-hidden="true"
      >
        {!imgError ? (
          <img
            src={resolvedLogoSrc}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={
              isDefaultBadge
                ? 'w-full h-full object-cover scale-[1.06]'
                : 'w-full h-full object-contain rounded-xl'
            }
          />
        ) : (
          <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            <rect width="48" height="48" rx="24" fill="#061439" />
            <path
              d="M24 13L15.5 34H20L21.7 29.6H26.3L28 34H32.5L24 13ZM23 25.8L24 23L25 25.8H23Z"
              fill="#FFFFFF"
            />
          </svg>
        )}
      </span>
      <span
        className={`font-display font-extrabold tracking-tight leading-none ${textSizes[size]}`}
      >
        {firstPart && (
          <span className={variant === 'dark' ? 'text-white' : 'text-[#0D1438]'}>
            {firstPart}{' '}
          </span>
        )}
        <span className="bg-gradient-to-r from-[#FF2485] to-[#D9005C] bg-clip-text text-transparent">
          {highlightPart}
        </span>
      </span>
    </span>
  );
};
