import React from 'react';

interface IconProps {
  className?: string;
}

export const InstagramIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2" />
    <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
  </svg>
);

export const FacebookIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M14.2 21V12.8H17L17.4 9.6H14.2V7.5C14.2 6.6 14.5 5.9 15.8 5.9H17.5V3.1C17.2 3.1 16.2 3 15 3C12.5 3 10.8 4.5 10.8 7.3V9.6H8V12.8H10.8V21H14.2Z" />
  </svg>
);

export const YouTubeIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M21.6 7.2C21.4 6.3 20.7 5.6 19.8 5.4C18.2 5 12 5 12 5C12 5 5.8 5 4.2 5.4C3.3 5.6 2.6 6.3 2.4 7.2C2 8.8 2 12 2 12C2 12 2 15.2 2.4 16.8C2.6 17.7 3.3 18.4 4.2 18.6C5.8 19 12 19 12 19C12 19 18.2 19 19.8 18.6C20.7 18.4 21.4 17.7 21.6 16.8C22 15.2 22 12 22 12C22 12 22 8.8 21.6 7.2ZM10 15V9L15.2 12L10 15Z" />
  </svg>
);

export const TikTokIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.6 5.82C15.9 5.02 15.5 3.98 15.5 2.85V2.5H12.5V15.4C12.5 16.85 11.35 18 9.9 18C8.45 18 7.3 16.85 7.3 15.4C7.3 13.95 8.45 12.8 9.9 12.8C10.15 12.8 10.4 12.85 10.65 12.92V9.85C10.4 9.81 10.15 9.79 9.9 9.79C6.8 9.79 4.3 12.3 4.3 15.4C4.3 18.5 6.8 21 9.9 21C13 21 15.5 18.5 15.5 15.4V8.8C16.75 9.7 18.25 10.22 19.9 10.22V7.22C18.6 7.22 17.42 6.68 16.6 5.82Z" />
  </svg>
);

export const TelegramIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.665 3.717L2.935 10.554C1.725 11.04 1.732 11.715 2.713 12.016L7.265 13.436L17.797 6.791C18.295 6.488 18.75 6.651 18.376 6.983L9.843 14.684H9.841L9.843 14.685L9.529 19.377C9.989 19.377 10.192 19.166 10.45 18.917L12.661 16.767L17.26 20.164C18.108 20.631 18.717 20.391 18.928 19.379L21.947 5.151C22.256 3.912 21.474 3.351 20.665 3.717Z" />
  </svg>
);

export const LinkedInIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
  </svg>
);

export const WhatsAppIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM17.85 16.12C17.61 16.8 16.44 17.42 15.88 17.5C15.38 17.57 14.74 17.6 14.04 17.38C13.61 17.24 13.06 17.06 12.36 16.75C9.41 15.48 7.49 12.5 7.34 12.3C7.19 12.1 6.14 10.71 6.14 9.27C6.14 7.83 6.9 7.12 7.17 6.83C7.44 6.54 7.75 6.47 7.95 6.47C8.15 6.47 8.34 6.47 8.51 6.48C8.69 6.49 8.93 6.41 9.17 6.99C9.41 7.58 10 9.02 10.07 9.17C10.14 9.32 10.19 9.5 10.09 9.69C9.99 9.89 9.94 10.01 9.8 10.18C9.65 10.35 9.49 10.56 9.36 10.69C9.21 10.84 9.06 11 9.23 11.29C9.4 11.58 9.99 12.55 10.86 13.33C11.98 14.33 12.93 14.64 13.22 14.79C13.51 14.94 13.68 14.91 13.86 14.71C14.03 14.51 14.6 13.84 14.79 13.55C14.99 13.25 15.18 13.3 15.45 13.4C15.72 13.5 17.16 14.21 17.45 14.35C17.75 14.5 17.94 14.57 18.02 14.69C18.09 14.81 18.09 15.44 17.85 16.12Z" />
  </svg>
);

export const PlatformIcon: React.FC<{
  platform: 'instagram' | 'facebook' | 'youtube' | 'tiktok' | 'telegram' | 'linkedin';
  className?: string;
}> = ({ platform, className }) => {
  switch (platform) {
    case 'instagram':
      return <InstagramIcon className={className} />;
    case 'facebook':
      return <FacebookIcon className={className} />;
    case 'youtube':
      return <YouTubeIcon className={className} />;
    case 'tiktok':
      return <TikTokIcon className={className} />;
    case 'telegram':
      return <TelegramIcon className={className} />;
    case 'linkedin':
      return <LinkedInIcon className={className} />;
  }
};
