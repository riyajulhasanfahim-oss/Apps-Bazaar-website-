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
  id: 'instagram' | 'facebook' | 'youtube' | 'tiktok' | 'telegram' | 'linkedin';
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
  product: 'SMM Panel App + Website',
  startingPrice: '৳1,400',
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
  'App + Website Included',
  'Built-in SMM Panel',
  'Secure Manual Payment',
  '24/7 Setup Support',
];

export const QUICK_BENEFITS = [
  { title: 'Super Fast', subtitle: 'Smooth speed' },
  { title: 'Highly Secure', subtitle: 'Safe order flow' },
  { title: 'Easy to Use', subtitle: 'Clean dashboard' },
  { title: '24/7 Support', subtitle: 'Quick setup help' },
  { title: 'App + Website', subtitle: 'Full bundle' },
  { title: 'Mobile Ready', subtitle: 'All screen sizes' },
];

export const PACKAGE_FEATURES: string[] = [
  'Branded SMM Panel Android App + Website',
  'Modern pink, white & dark navy commercial UI',
  'Ready-to-configure social media service categories',
  'Customer wallet balance & order history screens',
  'Manual payment verification flow setup',
  'Mobile-first responsive layout for all devices',
  'Complete initial setup & delivery assistance',
];

export const FEATURES: FeatureItem[] = [
  {
    id: 'premium-design',
    title: 'Premium App Design',
    description:
      'A crisp commercial interface crafted with modern typography, clear hierarchy, and smooth mobile navigation that builds instant buyer trust.',
    highlight: 'Commercial-grade UI',
    icon: 'design',
  },
  {
    id: 'smm-panel',
    title: 'SMM Panel Included',
    description:
      'Launch with a structured SMM Panel storefront supporting Instagram, Facebook, YouTube, TikTok, Telegram, and LinkedIn services.',
    highlight: 'All-in-one storefront',
    icon: 'panel',
  },
  {
    id: 'easy-to-use',
    title: 'Easy to Use',
    description:
      'Designed so your customers can browse categories, check prices in BDT, add funds, and track orders in just a few taps.',
    highlight: 'Zero technical friction',
    icon: 'easy',
  },
  {
    id: 'secure-payment',
    title: 'Secure Payment Process',
    description:
      'Built to support structured manual payment instructions and verification workflows tailored to local business needs.',
    highlight: 'Trusted payment flow',
    icon: 'secure',
  },
  {
    id: 'customer-support',
    title: 'Customer Support',
    description:
      'Get friendly onboarding assistance from initial branding setup to launch so you never feel stuck during configuration.',
    highlight: 'Guided onboarding',
    icon: 'support',
  },
  {
    id: 'mobile-friendly',
    title: 'Mobile Friendly',
    description:
      'Engineered mobile-first to look sharp and load quickly on Android phones, tablets, and desktop browsers alike.',
    highlight: 'Android & Web ready',
    icon: 'mobile',
  },
];

export const SMM_PLATFORMS: PlatformItem[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    accentBg: 'from-[#F58529] via-[#DD2A7B] to-[#8134AF]',
    services: [
      { name: 'Instagram Followers (Standard)', rate: '৳85 / 1K', delivery: 'Fast Start' },
      { name: 'Instagram Post Likes', rate: '৳35 / 1K', delivery: 'Instant' },
      { name: 'Instagram Reels Views', rate: '৳20 / 1K', delivery: 'Auto Speed' },
    ],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    accentBg: 'from-[#1877F2] to-[#0D5AC2]',
    services: [
      { name: 'Facebook Page Followers', rate: '৳95 / 1K', delivery: 'Steady' },
      { name: 'Facebook Post Reactions', rate: '৳45 / 1K', delivery: 'Fast Start' },
      { name: 'Facebook Video Views', rate: '৳30 / 1K', delivery: 'Instant' },
    ],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    accentBg: 'from-[#FF1E1E] to-[#C80000]',
    services: [
      { name: 'YouTube Video Views', rate: '৳140 / 1K', delivery: 'High Retention' },
      { name: 'YouTube Channel Subscribers', rate: '৳390 / 1K', delivery: 'Gradual' },
      { name: 'YouTube Video Likes', rate: '৳65 / 1K', delivery: 'Fast Start' },
    ],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    accentBg: 'from-[#141414] to-[#2B2B2B]',
    services: [
      { name: 'TikTok Video Views', rate: '৳18 / 1K', delivery: 'Instant' },
      { name: 'TikTok Profile Followers', rate: '৳110 / 1K', delivery: 'Fast Start' },
      { name: 'TikTok Video Likes', rate: '৳40 / 1K', delivery: 'Auto Speed' },
    ],
  },
  {
    id: 'telegram',
    name: 'Telegram',
    accentBg: 'from-[#2AABEE] to-[#1D8CC8]',
    services: [
      { name: 'Telegram Channel Members', rate: '৳90 / 1K', delivery: 'Fast Start' },
      { name: 'Telegram Post Views', rate: '৳15 / 1K', delivery: 'Instant' },
      { name: 'Telegram Reactions', rate: '৳32 / 1K', delivery: 'Auto Speed' },
    ],
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    accentBg: 'from-[#0A66C2] to-[#004182]',
    services: [
      { name: 'LinkedIn Company Followers', rate: '৳240 / 1K', delivery: 'Gradual' },
      { name: 'LinkedIn Post Likes', rate: '৳120 / 1K', delivery: 'Steady' },
      { name: 'LinkedIn Profile Connections', rate: '৳280 / 1K', delivery: 'Gradual' },
    ],
  },
];

export const HOW_IT_WORKS_STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Choose Your Package',
    description:
      'Review the Apps Bazaar SMM Panel App + Website package starting at ৳1,400 and click Buy Now to start your setup request.',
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
      'Our team configures your branded SMM Panel app and website and delivers everything ready for you to launch.',
  },
];

export const DEMO_REVIEWS: DemoReviewItem[] = [
  {
    id: 'review-1',
    placeholderName: 'Rakib Hasan',
    placeholderRole: 'SMM Panel Owner · Dhaka',
    initials: 'RH',
    quote:
      'Apps Bazaar is amazing! I got my Android app and website set up quickly, and my customers love how clean and fast the mobile dashboard feels.',
    rating: 5,
  },
  {
    id: 'review-2',
    placeholderName: 'Maria Akter',
    placeholderRole: 'Digital Marketer · Chattogram',
    initials: 'MA',
    quote:
      'Very easy to use and excellent support. Their team guided me through the entire setup and payment configuration without any hassle.',
    rating: 5,
  },
  {
    id: 'review-3',
    placeholderName: 'Fahim Ahmed',
    placeholderRole: 'Online Business · Sylhet',
    initials: 'FA',
    quote:
      'Best value for ৳1,400! Getting both the branded SMM panel app and responsive website together helped me launch my business right away.',
    rating: 5,
  },
  {
    id: 'review-4',
    placeholderName: 'Tanvir Rahman',
    placeholderRole: 'Agency Founder · Rajshahi',
    initials: 'TR',
    quote:
      'Modern design, smooth performance on Android phones, and fast delivery. Highly recommended for anyone starting an SMM service.',
    rating: 5,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-apps-bazaar',
    question: 'What is Apps Bazaar?',
    answer:
      'Apps Bazaar is a commercial ready-to-launch solution providing a modern SMM Panel Android App and matching responsive Website starting at ৳1,400. It helps entrepreneurs and agencies present social media marketing services professionally under their own brand.',
  },
  {
    id: 'what-do-i-get',
    question: 'What do I get after purchasing?',
    answer:
      'You receive the complete SMM Panel App + Website setup featuring a modern user dashboard, organized social platform service sections (Instagram, Facebook, YouTube, TikTok, Telegram, LinkedIn), manual payment instruction flow, and guided onboarding support.',
  },
  {
    id: 'manual-payment',
    question: 'How does manual payment work?',
    answer:
      'Simply send ৳1,400 to our official payment number (01864670673) via bKash, Nagad, Rocket, or Upay, then submit your sender mobile number and Transaction ID (TrxID) in the order form so our team can verify and start your setup right away.',
  },
  {
    id: 'setup-time',
    question: 'How long does app setup take?',
    answer:
      'Standard setup typically completes within 24 to 48 hours after payment verification and receipt of your basic branding details (such as your app name, logo, and preferred contact links).',
  },
  {
    id: 'receive-app',
    question: 'How will I receive my app?',
    answer:
      'When your setup is finalized, we deliver your ready-to-use Android app build and live website access details directly via your preferred delivery channel (WhatsApp or email), along with a short guide to help you get started.',
  },
];
