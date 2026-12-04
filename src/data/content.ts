export interface NavItem {
  label: string;
  href: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  highlight: string;
  icon: 'design' | 'panel' | 'easy' | 'secure' | 'support' | 'mobile';
}

export interface PlatformService {
  name: string;
  rate: string;
  delivery: string;
}

export interface PlatformItem {
  id: 'multiplayer' | 'invite' | 'modes' | 'controls' | 'history' | 'wallet';
  name: string;
  accentBg: string;
  services: PlatformService[];
}

export interface StepItem {
  number: string;
  title: string;
  description: string;
}

export interface DemoReviewItem {
  id: string;
  placeholderName: string;
  placeholderRole: string;
  initials: string;
  quote: string;
  rating: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PackageSelection {
  packageId?: string;
  name: string;
  price: string;
  source: string;
}

export const BRAND = {
  name: 'Apps Bazaar',
  tagline: 'Smart Solution for a Better Tomorrow.',
  product: 'Ludo Game App + Website',
  startingPrice: '৳3,000',
  whatsappPlaceholder: '+880 1XXX-XXXXXX (Placeholder)',
  emailPlaceholder: 'support@appsbazaar-demo.com',
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

export const HERO_HIGHLIGHTS: string[] = [
  'Online Multiplayer Ludo',
  'Invite Link (No Room Code)',
  'Member & Admin Modes',
  'Wallet & In-App Bonus',
];

export const QUICK_BENEFITS = [
  { title: 'Multiplayer Ludo', subtitle: '4-player live rooms' },
  { title: 'Shareable Link', subtitle: 'No room code needed' },
  { title: 'Member & Admin', subtitle: 'Dual role access' },
  { title: 'Game Controls', subtitle: 'Create, start & stop' },
  { title: 'Wallet & Bonus', subtitle: 'In-app rewards' },
  { title: 'App + Website', subtitle: 'All screen sizes' },
];

export const PACKAGE_FEATURES: string[] = [
  'Branded Online Multiplayer Ludo App + Website',
  'Play with friends via direct invite link (no Room Code)',
  'Two dedicated modes: Member Dashboard & Full Admin Panel',
  'Create, start, and stop live game rooms anytime',
  'In-game chat, emoji reactions & 4-player match rooms',
  'Game history, match reports, wallet & in-app bonus system',
  'Complete initial setup & launch support',
];

export const FEATURES: FeatureItem[] = [
  {
    id: 'premium-design',
    title: 'Multiplayer Ludo UI',
    description:
      'A crisp, engaging Ludo gaming interface complete with live 4-player game boards, turn indicators, in-game chat, and quick emoji reactions.',
    highlight: 'Commercial-grade UI',
    icon: 'design',
  },
  {
    id: 'invite-link',
    title: 'Direct Link Sharing',
    description:
      'Create a game room and share a one-tap invite link directly to WhatsApp, Facebook, or Messenger — friends join instantly with no room code required.',
    highlight: 'Zero room codes',
    icon: 'panel',
  },
  {
    id: 'member-admin',
    title: 'Member & Admin Modes',
    description:
      'Clean separation between player access and full administrative control, allowing admins to manage members, rooms, and game settings effortlessly.',
    highlight: '2 dedicated modes',
    icon: 'easy',
  },
  {
    id: 'wallet-bonus',
    title: 'Wallet & In-App Bonus',
    description:
      'Includes player wallet balances, in-app bonus rewards, and structured manual payment verification tailored to local business needs.',
    highlight: 'Built-in wallet',
    icon: 'secure',
  },
  {
    id: 'history-reports',
    title: 'Game History & Controls',
    description:
      'Track won and lost matches, inspect player reports, and start or stop game rooms in real time with complete administrative visibility.',
    highlight: 'Full control',
    icon: 'support',
  },
  {
    id: 'mobile-friendly',
    title: 'Android App & Website',
    description:
      'Engineered mobile-first to run smoothly on Android smartphones, tablets, and web browsers under your own custom brand.',
    highlight: 'Android & Web ready',
    icon: 'mobile',
  },
];

export const GAME_HIGHLIGHT_GROUPS: PlatformItem[] = [
  {
    id: 'multiplayer',
    name: 'Multiplayer',
    accentBg: 'from-[#2563EB] to-[#1D4ED8]',
    services: [
      { name: 'Live 4-Player Ludo Room', rate: 'Real-time', delivery: 'Online' },
      { name: 'Turn Indicator & Dice Board', rate: 'Smooth UI', delivery: 'Instant' },
      { name: 'In-Game Chat & Emoji Bar', rate: 'Interactive', delivery: 'Built-in' },
    ],
  },
  {
    id: 'invite',
    name: 'Share Link',
    accentBg: 'from-[#16A34A] to-[#15803D]',
    services: [
      { name: 'One-Tap Game Room Link', rate: 'No Code', delivery: 'Instant' },
      { name: 'WhatsApp, FB & Messenger Share', rate: '1-Click', delivery: 'Built-in' },
      { name: 'Direct Copy Invite URL', rate: 'Fast Join', delivery: 'Ready' },
    ],
  },
  {
    id: 'modes',
    name: '2 Modes',
    accentBg: 'from-[#E60067] to-[#B80052]',
    services: [
      { name: 'Member Dashboard View', rate: 'Player UI', delivery: 'Active' },
      { name: 'Full Admin Control Mode', rate: 'All Access', delivery: 'Protected' },
      { name: 'Member Management Tools', rate: 'Complete', delivery: 'Real-time' },
    ],
  },
  {
    id: 'controls',
    name: 'Controls',
    accentBg: 'from-[#7C3AED] to-[#5B21B6]',
    services: [
      { name: 'Create New Game Room', rate: '1-Tap', delivery: 'Instant' },
      { name: 'Start & Pause Match Controls', rate: 'Admin', delivery: 'Live' },
      { name: 'End or Reset Room Anytime', rate: 'Full Control', delivery: 'Real-time' },
    ],
  },
  {
    id: 'history',
    name: 'History',
    accentBg: 'from-[#0284C7] to-[#0369A1]',
    services: [
      { name: 'Player Win / Loss Log', rate: 'Detailed', delivery: 'Auto' },
      { name: 'Recent Match Timestamps', rate: 'Live Sync', delivery: 'Synced' },
      { name: 'Admin Game Reports View', rate: 'Complete', delivery: 'Real-time' },
    ],
  },
  {
    id: 'wallet',
    name: 'Wallet',
    accentBg: 'from-[#D97706] to-[#B45309]',
    services: [
      { name: 'Player Coin & Wallet Balance', rate: 'Live View', delivery: 'Built-in' },
      { name: 'In-App Bonus Rewards', rate: 'Custom', delivery: 'Admin Set' },
      { name: 'Manual Top-Up Verification', rate: 'Secure', delivery: 'Verified' },
    ],
  },
];

export const HOW_IT_WORKS_STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Choose Your Package',
    description:
      'Review the Apps Bazaar Ludo Game App + Website package at ৳3,000 and click Advance Now to start your setup request.',
  },
  {
    number: '02',
    title: 'Complete Your Payment',
    description:
      'Follow the clear manual payment instructions and submit your payment details for quick verification.',
  },
  {
    number: '03',
    title: 'Receive Your App Setup',
    description:
      'Our team configures your branded Ludo Game app and website with Member & Admin modes and delivers everything ready to launch.',
  },
];

export const DEMO_REVIEWS: DemoReviewItem[] = [
  {
    id: 'review-1',
    placeholderName: 'Rakib Hasan',
    placeholderRole: 'App Owner · Dhaka',
    initials: 'RH',
    quote:
      'Apps Bazaar is amazing! I got my Ludo game Android app and website set up quickly, and players love joining with just a link without entering room codes.',
    rating: 5,
  },
  {
    id: 'review-2',
    placeholderName: 'Maria Akter',
    placeholderRole: 'Digital Entrepreneur · Chattogram',
    initials: 'MA',
    quote:
      'Having both Member and Admin modes inside one clean app makes managing members, rooms, and bonuses effortless.',
    rating: 5,
  },
  {
    id: 'review-3',
    placeholderName: 'Fahim Ahmed',
    placeholderRole: 'Community Founder · Sylhet',
    initials: 'FA',
    quote:
      'Best value for ৳3,000! Getting the branded multiplayer Ludo app, game history, wallet, and responsive website together helped me launch right away.',
    rating: 5,
  },
  {
    id: 'review-4',
    placeholderName: 'Tanvir Rahman',
    placeholderRole: 'Platform Admin · Rajshahi',
    initials: 'TR',
    quote:
      'Smooth gameplay UI on Android phones, fast admin controls to start or stop rooms, and quick setup delivery.',
    rating: 5,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-apps-bazaar',
    question: 'What is Apps Bazaar?',
    answer:
      'Apps Bazaar provides a complete, ready-to-launch Online Multiplayer Ludo Game Android App and matching responsive Website at ৳3,000. It includes Member and Admin modes, shareable invite links without room codes, wallet management, and game history.',
  },
  {
    id: 'what-do-i-get',
    question: 'What do I get after purchasing?',
    answer:
      'You receive your branded Ludo Game App + Website setup featuring live 4-player rooms, one-tap invite link sharing, Member & Admin modes, game creation/start/stop controls, match history reports, wallet & in-app bonus features, and guided onboarding support.',
  },
  {
    id: 'manual-payment',
    question: 'How does manual payment work?',
    answer:
      'Simply send ৳3,000 to our official payment number (01864670673) via bKash, Nagad, Rocket, or Upay, then submit your sender mobile number and Transaction ID (TrxID) in the order form so our team can verify and start your setup right away.',
  },
  {
    id: 'setup-time',
    question: 'How long does app setup take?',
    answer:
      'Standard setup generally completes within 2–3 hours after payment verification and receipt of your branding details (such as your app name, logo, and preferred contact links).',
  },
  {
    id: 'receive-app',
    question: 'How will I receive my app?',
    answer:
      'When your setup is finalized, we deliver your ready-to-use Android app build and live website access details directly via WhatsApp or IMO, along with admin panel instructions.',
  },
];
