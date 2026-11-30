import React from 'react';
import { PaymentMethodId } from '../../data/orderConfig';

interface PaymentMethodBadgeProps {
  method: PaymentMethodId;
  size?: 'sm' | 'md';
}

export const PaymentMethodBadge: React.FC<PaymentMethodBadgeProps> = ({
  method,
  size = 'md',
}) => {
  const boxClass = size === 'sm' ? 'h-9 w-9 rounded-lg' : 'h-11 w-11 rounded-xl';

  switch (method) {
    case 'bkash':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center bg-[#E2136E] text-white shrink-0 shadow-xs`}
          aria-hidden="true"
        >
          {/* Stylized origami bird emblem inspired by bKash */}
          <svg viewBox="0 0 36 36" fill="none" className="w-6 h-6">
            <path
              d="M7 11L19.5 14.5L15 24.5L7 11Z"
              fill="#FFFFFF"
              fillOpacity="0.95"
            />
            <path
              d="M19.5 14.5L29 10L22.5 22L15 24.5L19.5 14.5Z"
              fill="#FFD1E6"
            />
            <path d="M15 24.5L22.5 22L19 28L15 24.5Z" fill="#FFFFFF" />
          </svg>
        </span>
      );

    case 'nagad':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center bg-gradient-to-br from-[#F7941D] to-[#ED1C24] text-white shrink-0 shadow-xs`}
          aria-hidden="true"
        >
          {/* Stylized circular flame / mark inspired by Nagad */}
          <svg viewBox="0 0 36 36" fill="none" className="w-6 h-6">
            <circle cx="18" cy="18" r="11" stroke="#FFFFFF" strokeWidth="2.2" />
            <path
              d="M13 22V14L23 22V14"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );

    case 'rocket':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center bg-[#8C3494] text-white shrink-0 shadow-xs`}
          aria-hidden="true"
        >
          {/* Stylized rocket / upward burst mark */}
          <svg viewBox="0 0 36 36" fill="none" className="w-6 h-6">
            <path
              d="M24.5 10.5C20.5 10.8 16.5 13 14 16.5L10.5 17.5L14 21L15 24.5L18.5 21C22 18.5 24.2 14.5 24.5 10.5Z"
              fill="#FFFFFF"
            />
            <circle cx="19.5" cy="15.5" r="2" fill="#8C3494" />
            <path
              d="M11 25L13.5 22.5"
              stroke="#FFD8F9"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </span>
      );

    case 'upay':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center bg-[#0052A5] text-[#FFD100] shrink-0 shadow-xs`}
          aria-hidden="true"
        >
          {/* Stylized U emblem with gold accent */}
          <svg viewBox="0 0 36 36" fill="none" className="w-6 h-6">
            <path
              d="M12 11V19.5C12 22.8137 14.6863 25.5 18 25.5C21.3137 25.5 24 22.8137 24 19.5V11"
              stroke="#FFD100"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="24" cy="10.5" r="2" fill="#FFFFFF" />
          </svg>
        </span>
      );
  }
};
