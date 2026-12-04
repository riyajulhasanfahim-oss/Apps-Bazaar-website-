export type PaymentMethodId = 'bkash' | 'nagad' | 'rocket' | 'upay';

export interface OrderPackage {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  priceAmount: number;
  oldPriceAmount?: number;
  highlights: string[];
  recommended?: boolean;
}

export const OLD_PRICE_AMOUNT = 5000;
export const OLD_PRICE_FORMATTED = '৳5,000';

export interface PaymentMethodConfig {
  id: PaymentMethodId;
  name: string;
  accountType: string;
  demoNumber: string;
  demoLabel: string;
  brandColor: string;
  brandBgSoft: string;
  brandBorder: string;
  steps: string[];
}

export const ORDER_PACKAGES: OrderPackage[] = [
  {
    id: 'starter-smm-bundle',
    name: 'Ludo Game App + Website',
    shortLabel: 'Complete Package',
    description:
      'Complete branded Online Multiplayer Ludo Game App and matching responsive Website ready to launch.',
    priceAmount: 3000,
    oldPriceAmount: 5000,
    recommended: true,
    highlights: [
      'Branded Multiplayer Ludo App + Website',
      'Direct invite link play (no Room Code)',
      'Member & Admin modes with full control',
      'Wallet, bonus & game history reports',
    ],
  },
];

export const OFFICIAL_PAYMENT_NUMBER = '01864670673';

export const PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: 'bkash',
    name: 'bKash',
    accountType: 'Personal · Send Money',
    demoNumber: OFFICIAL_PAYMENT_NUMBER,
    demoLabel: 'Official bKash Number',
    brandColor: '#E2136E',
    brandBgSoft: '#FFF0F6',
    brandBorder: '#F7B8D4',
    steps: [
      'Open your bKash mobile app or dial *247#.',
      'Select "Send Money" from the main menu.',
      'Enter the bKash number (01864670673) shown above carefully.',
      'Enter the exact payable amount and add your name as reference.',
      'Confirm with your PIN and enter the Transaction ID (TrxID) below.',
    ],
  },
  {
    id: 'nagad',
    name: 'Nagad',
    accountType: 'Personal · Send Money',
    demoNumber: OFFICIAL_PAYMENT_NUMBER,
    demoLabel: 'Official Nagad Number',
    brandColor: '#EC1C24',
    brandBgSoft: '#FFF4F0',
    brandBorder: '#FAC6B8',
    steps: [
      'Open your Nagad mobile app or dial *167#.',
      'Choose "Send Money" from the options.',
      'Enter the Nagad number (01864670673) shown above carefully.',
      'Enter the exact payable amount for your package.',
      'Complete the transfer and paste the Transaction ID in the form below.',
    ],
  },
  {
    id: 'rocket',
    name: 'Rocket',
    accountType: 'Personal · Send Money',
    demoNumber: OFFICIAL_PAYMENT_NUMBER,
    demoLabel: 'Official Rocket Number',
    brandColor: '#8C3494',
    brandBgSoft: '#FAF2FC',
    brandBorder: '#E0BCE6',
    steps: [
      'Open the Dutch-Bangla Rocket app or dial *322#.',
      'Tap "Send Money" to transfer to the listed account.',
      'Enter the Rocket number (01864670673) displayed above.',
      'Input the exact payable amount and confirm the transaction.',
      'Note down your Transaction ID and enter it in the section below.',
    ],
  },
  {
    id: 'upay',
    name: 'Upay',
    accountType: 'Personal · Send Money',
    demoNumber: OFFICIAL_PAYMENT_NUMBER,
    demoLabel: 'Official Upay Number',
    brandColor: '#0052A5',
    brandBgSoft: '#F0F6FF',
    brandBorder: '#BDD7F8',
    steps: [
      'Open your Upay app or dial *268#.',
      'Select "Send Money" from your Upay dashboard.',
      'Enter the Upay number (01864670673) shown above and verify it carefully.',
      'Enter the exact payable amount shown in your order summary.',
      'Confirm payment and submit your Transaction ID below.',
    ],
  },
];

export function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}
