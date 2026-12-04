import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { BRAND } from '../data/content';
import {
  ORDER_PACKAGES,
  PAYMENT_METHODS,
  PaymentMethodId,
} from '../data/orderConfig';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import { recordAdminAuditLog } from './auditLogService';

export interface WebsiteConfig {
  websiteName: string;
  logoUrl: string;
  bannerImageUrl: string;
  heroHeadline: string;
  heroDescription: string;
  tagline: string;
  whatsappNumber: string;
  imoNumber: string;
  facebookUrl: string;
  youtubeUrl: string;
  footerDescription: string;
  copyrightText: string;
  announcementNotice: string;
  updatedBy?: string;
  updatedAt?: Date | null;
}

export interface ManagedPackage {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  priceAmount: number;
  features: string[];
  imageUrl: string;
  enabled: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface SinglePaymentMethodSetting {
  id: PaymentMethodId;
  name: string;
  number: string;
  accountType: string;
  enabled: boolean;
  instructions: string;
}

export interface ExpandedPaymentSettings {
  bkashNumber: string;
  bkashAccountType: string;
  bkashEnabled: boolean;
  bkashInstructions: string;
  nagadNumber: string;
  nagadAccountType: string;
  nagadEnabled: boolean;
  nagadInstructions: string;
  rocketNumber: string;
  rocketAccountType: string;
  rocketEnabled: boolean;
  rocketInstructions: string;
  upayNumber: string;
  upayAccountType: string;
  upayEnabled: boolean;
  upayInstructions: string;
  isLiveNumbers: boolean;
  supportWhatsapp: string;
  updatedBy?: string;
  updatedAt?: Date | null;
}

export interface DeliveryNoticeConfig {
  enabled: boolean;
  title: string;
  estimatedTime: string;
  description: string;
  updatedBy?: string;
  updatedAt?: Date | null;
}

export interface MessageTemplatesConfig {
  orderConfirmation: string;
  paymentConfirmation: string;
  orderProcessing: string;
  orderCompleted: string;
  updatedBy?: string;
  updatedAt?: Date | null;
}

export const DEFAULT_WEBSITE_CONFIG: WebsiteConfig = {
  websiteName: BRAND.name,
  logoUrl: '',
  bannerImageUrl: '',
  heroHeadline: 'Grow Your Business with Apps Bazaar',
  heroDescription:
    'Online Multiplayer Ludo Game App & Website — play with friends via link, with Member & Admin control.',
  tagline: BRAND.tagline,
  whatsappNumber: BRAND.whatsappPlaceholder,
  imoNumber: '',
  facebookUrl: '',
  youtubeUrl: '',
  footerDescription:
    'Launch a complete Online Multiplayer Ludo Game App and Website with Member & Admin controls, shareable invite links, and wallet management.',
  copyrightText: '© 2026 Apps Bazaar. All rights reserved.',
  announcementNotice: '',
};

export const DEFAULT_MANAGED_PACKAGES: ManagedPackage[] = ORDER_PACKAGES.map(
  (pkg, index) => ({
    id: pkg.id,
    name: pkg.name,
    shortLabel: pkg.shortLabel,
    description: pkg.description,
    priceAmount: pkg.priceAmount,
    features: pkg.highlights,
    imageUrl: '',
    enabled: true,
    featured: Boolean(pkg.recommended),
    sortOrder: index,
  })
);

function getDefaultMethod(id: PaymentMethodId) {
  return PAYMENT_METHODS.find((m) => m.id === id) ?? PAYMENT_METHODS[0];
}

export const DEFAULT_PAYMENT_SETTINGS: ExpandedPaymentSettings = {
  bkashNumber: getDefaultMethod('bkash').demoNumber,
  bkashAccountType: getDefaultMethod('bkash').accountType,
  bkashEnabled: true,
  bkashInstructions: getDefaultMethod('bkash').steps.join('\n'),
  nagadNumber: getDefaultMethod('nagad').demoNumber,
  nagadAccountType: getDefaultMethod('nagad').accountType,
  nagadEnabled: true,
  nagadInstructions: getDefaultMethod('nagad').steps.join('\n'),
  rocketNumber: getDefaultMethod('rocket').demoNumber,
  rocketAccountType: getDefaultMethod('rocket').accountType,
  rocketEnabled: true,
  rocketInstructions: getDefaultMethod('rocket').steps.join('\n'),
  upayNumber: getDefaultMethod('upay').demoNumber,
  upayAccountType: getDefaultMethod('upay').accountType,
  upayEnabled: true,
  upayInstructions: getDefaultMethod('upay').steps.join('\n'),
  isLiveNumbers: true,
  supportWhatsapp: '',
};

export const DEFAULT_DELIVERY_NOTICE: DeliveryNoticeConfig = {
  enabled: true,
  title: 'Estimated Setup & Delivery Time',
  estimatedTime: '2–3 hours',
  description:
    'Your app setup will generally be completed within 2–3 hours. Please stay active and keep your WhatsApp/IMO number available. Our team will contact you soon.',
};

export const DEFAULT_MESSAGE_TEMPLATES: MessageTemplatesConfig = {
  orderConfirmation:
    'Hello {customerName}, we have received your Apps Bazaar order ({requestId}) for {packageName} ({amount}). Our team is reviewing your {paymentMethod} payment details now. Thank you!',
  paymentConfirmation:
    'Hello {customerName}, your {paymentMethod} payment of {amount} for order {requestId} has been verified! Your {packageName} setup is now confirmed and queued.',
  orderProcessing:
    'Hello {customerName}, great news! Our team is actively setting up your {packageName} for order {requestId}. Estimated completion time: {estimatedTime}. Please stay available on WhatsApp/IMO.',
  orderCompleted:
    'Hello {customerName}, your Apps Bazaar order ({requestId} — {packageName}) is now completed and ready to launch! Please reply here so we can share your app & website delivery details.',
};

export function renderMessageTemplate(
  template: string,
  vars: {
    customerName: string;
    requestId: string;
    packageName: string;
    amount: string;
    paymentMethod: string;
    estimatedTime?: string;
  }
): string {
  return template
    .replace(/\{customerName\}/g, vars.customerName)
    .replace(/\{requestId\}/g, vars.requestId)
    .replace(/\{packageName\}/g, vars.packageName)
    .replace(/\{amount\}/g, vars.amount)
    .replace(/\{paymentMethod\}/g, vars.paymentMethod)
    .replace(/\{estimatedTime\}/g, vars.estimatedTime || '2–3 hours');
}

export function sanitizeHttpsUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https:\/\//i.test(trimmed)) return trimmed;
  return '';
}

export function extractMethodSettingsList(
  settings: ExpandedPaymentSettings
): SinglePaymentMethodSetting[] {
  return [
    {
      id: 'bkash',
      name: 'bKash',
      number: settings.bkashNumber,
      accountType: settings.bkashAccountType,
      enabled: settings.bkashEnabled,
      instructions: settings.bkashInstructions,
    },
    {
      id: 'nagad',
      name: 'Nagad',
      number: settings.nagadNumber,
      accountType: settings.nagadAccountType,
      enabled: settings.nagadEnabled,
      instructions: settings.nagadInstructions,
    },
    {
      id: 'rocket',
      name: 'Rocket',
      number: settings.rocketNumber,
      accountType: settings.rocketAccountType,
      enabled: settings.rocketEnabled,
      instructions: settings.rocketInstructions,
    },
    {
      id: 'upay',
      name: 'Upay',
      number: settings.upayNumber,
      accountType: settings.upayAccountType,
      enabled: settings.upayEnabled,
      instructions: settings.upayInstructions,
    },
  ];
}

// --- Website Config ---
export function subscribeWebsiteConfig(
  onUpdate: (config: WebsiteConfig) => void
): () => void {
  const docRef = doc(db, 'settings', 'websiteConfig');
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(DEFAULT_WEBSITE_CONFIG);
        return;
      }
      const d = snap.data();
      onUpdate({
        websiteName: String(d.websiteName || DEFAULT_WEBSITE_CONFIG.websiteName),
        logoUrl: String(d.logoUrl ?? ''),
        bannerImageUrl: String(d.bannerImageUrl ?? ''),
        heroHeadline: String(
          d.heroHeadline || DEFAULT_WEBSITE_CONFIG.heroHeadline
        ),
        heroDescription: String(
          d.heroDescription || DEFAULT_WEBSITE_CONFIG.heroDescription
        ),
        tagline: String(d.tagline || DEFAULT_WEBSITE_CONFIG.tagline),
        whatsappNumber: String(d.whatsappNumber ?? ''),
        imoNumber: String(d.imoNumber ?? ''),
        facebookUrl: String(d.facebookUrl ?? ''),
        youtubeUrl: String(d.youtubeUrl ?? ''),
        footerDescription: String(
          d.footerDescription || DEFAULT_WEBSITE_CONFIG.footerDescription
        ),
        copyrightText: String(
          d.copyrightText || DEFAULT_WEBSITE_CONFIG.copyrightText
        ),
        announcementNotice: String(d.announcementNotice ?? ''),
        updatedBy: d.updatedBy ? String(d.updatedBy) : undefined,
        updatedAt:
          d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null,
      });
    },
    (error) => {
      console.warn('WebsiteConfig subscription fallback:', error);
      onUpdate(DEFAULT_WEBSITE_CONFIG);
    }
  );
}

export async function saveWebsiteConfig(
  config: Omit<WebsiteConfig, 'updatedBy' | 'updatedAt'>,
  adminUser: User
): Promise<void> {
  const path = 'settings/websiteConfig';
  try {
    await setDoc(doc(db, 'settings', 'websiteConfig'), {
      websiteName: config.websiteName.trim().slice(0, 80) || BRAND.name,
      logoUrl: sanitizeHttpsUrl(config.logoUrl).slice(0, 2048),
      bannerImageUrl: sanitizeHttpsUrl(config.bannerImageUrl).slice(0, 2048),
      heroHeadline:
        config.heroHeadline.trim().slice(0, 140) ||
        DEFAULT_WEBSITE_CONFIG.heroHeadline,
      heroDescription:
        config.heroDescription.trim().slice(0, 500) ||
        DEFAULT_WEBSITE_CONFIG.heroDescription,
      tagline:
        config.tagline.trim().slice(0, 140) || DEFAULT_WEBSITE_CONFIG.tagline,
      whatsappNumber: config.whatsappNumber.trim().slice(0, 40),
      imoNumber: config.imoNumber.trim().slice(0, 40),
      facebookUrl: sanitizeHttpsUrl(config.facebookUrl).slice(0, 500),
      youtubeUrl: sanitizeHttpsUrl(config.youtubeUrl).slice(0, 500),
      footerDescription: config.footerDescription.trim().slice(0, 400),
      copyrightText: config.copyrightText.trim().slice(0, 160),
      announcementNotice: config.announcementNotice.trim().slice(0, 240),
      updatedBy: (adminUser.email || adminUser.uid).slice(0, 160),
      updatedAt: serverTimestamp(),
    });
    await recordAdminAuditLog(
      {
        action: 'Website Settings Updated',
        targetType: 'settings',
        targetId: 'websiteConfig',
        targetLabel: config.websiteName.trim() || BRAND.name,
        summary: `Updated website branding, hero content, contact links, and footer settings.`,
        newState: config.websiteName.trim() || BRAND.name,
      },
      adminUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Payment Settings ---
export function subscribePaymentSettings(
  onUpdate: (config: ExpandedPaymentSettings) => void
): () => void {
  const docRef = doc(db, 'settings', 'paymentConfig');
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(DEFAULT_PAYMENT_SETTINGS);
        return;
      }
      const d = snap.data();
      const resolveLiveNumber = (raw: unknown, fallback: string): string => {
        const val = String(raw ?? '').trim();
        if (
          !val ||
          val.toUpperCase().includes('01XXX') ||
          val.toLowerCase().includes('placeholder') ||
          val.toLowerCase().includes('demo')
        ) {
          return fallback;
        }
        return val;
      };
      const resolveInstructions = (raw: unknown, fallback: string): string => {
        const val = String(raw ?? '').trim();
        if (!val || val.toLowerCase().includes('demo ')) {
          return fallback;
        }
        return val;
      };
      onUpdate({
        bkashNumber: resolveLiveNumber(
          d.bkashNumber,
          DEFAULT_PAYMENT_SETTINGS.bkashNumber
        ),
        bkashAccountType: String(
          d.bkashAccountType ?? DEFAULT_PAYMENT_SETTINGS.bkashAccountType
        ),
        bkashEnabled:
          typeof d.bkashEnabled === 'boolean' ? d.bkashEnabled : true,
        bkashInstructions: resolveInstructions(
          d.bkashInstructions,
          DEFAULT_PAYMENT_SETTINGS.bkashInstructions
        ),
        nagadNumber: resolveLiveNumber(
          d.nagadNumber,
          DEFAULT_PAYMENT_SETTINGS.nagadNumber
        ),
        nagadAccountType: String(
          d.nagadAccountType ?? DEFAULT_PAYMENT_SETTINGS.nagadAccountType
        ),
        nagadEnabled:
          typeof d.nagadEnabled === 'boolean' ? d.nagadEnabled : true,
        nagadInstructions: resolveInstructions(
          d.nagadInstructions,
          DEFAULT_PAYMENT_SETTINGS.nagadInstructions
        ),
        rocketNumber: resolveLiveNumber(
          d.rocketNumber,
          DEFAULT_PAYMENT_SETTINGS.rocketNumber
        ),
        rocketAccountType: String(
          d.rocketAccountType ?? DEFAULT_PAYMENT_SETTINGS.rocketAccountType
        ),
        rocketEnabled:
          typeof d.rocketEnabled === 'boolean' ? d.rocketEnabled : true,
        rocketInstructions: resolveInstructions(
          d.rocketInstructions,
          DEFAULT_PAYMENT_SETTINGS.rocketInstructions
        ),
        upayNumber: resolveLiveNumber(
          d.upayNumber,
          DEFAULT_PAYMENT_SETTINGS.upayNumber
        ),
        upayAccountType: String(
          d.upayAccountType ?? DEFAULT_PAYMENT_SETTINGS.upayAccountType
        ),
        upayEnabled: typeof d.upayEnabled === 'boolean' ? d.upayEnabled : true,
        upayInstructions: resolveInstructions(
          d.upayInstructions,
          DEFAULT_PAYMENT_SETTINGS.upayInstructions
        ),
        isLiveNumbers: true,
        supportWhatsapp: String(d.supportWhatsapp ?? ''),
        updatedBy: d.updatedBy ? String(d.updatedBy) : undefined,
        updatedAt:
          d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null,
      });
    },
    (error) => {
      console.warn('PaymentSettings subscription fallback:', error);
      onUpdate(DEFAULT_PAYMENT_SETTINGS);
    }
  );
}

export async function saveExpandedPaymentSettings(
  config: Omit<ExpandedPaymentSettings, 'updatedBy' | 'updatedAt'>,
  adminUser: User
): Promise<void> {
  const path = 'settings/paymentConfig';
  try {
    await setDoc(doc(db, 'settings', 'paymentConfig'), {
      bkashNumber: config.bkashNumber.trim().slice(0, 40),
      bkashAccountType: config.bkashAccountType.trim().slice(0, 60),
      bkashEnabled: Boolean(config.bkashEnabled),
      bkashInstructions: config.bkashInstructions.trim().slice(0, 800),
      nagadNumber: config.nagadNumber.trim().slice(0, 40),
      nagadAccountType: config.nagadAccountType.trim().slice(0, 60),
      nagadEnabled: Boolean(config.nagadEnabled),
      nagadInstructions: config.nagadInstructions.trim().slice(0, 800),
      rocketNumber: config.rocketNumber.trim().slice(0, 40),
      rocketAccountType: config.rocketAccountType.trim().slice(0, 60),
      rocketEnabled: Boolean(config.rocketEnabled),
      rocketInstructions: config.rocketInstructions.trim().slice(0, 800),
      upayNumber: config.upayNumber.trim().slice(0, 40),
      upayAccountType: config.upayAccountType.trim().slice(0, 60),
      upayEnabled: Boolean(config.upayEnabled),
      upayInstructions: config.upayInstructions.trim().slice(0, 800),
      isLiveNumbers: Boolean(config.isLiveNumbers),
      supportWhatsapp: config.supportWhatsapp.trim().slice(0, 40),
      updatedBy: (adminUser.email || adminUser.uid).slice(0, 160),
      updatedAt: serverTimestamp(),
    });
    const enabledCount = [
      config.bkashEnabled,
      config.nagadEnabled,
      config.rocketEnabled,
      config.upayEnabled,
    ].filter(Boolean).length;
    await recordAdminAuditLog(
      {
        action: 'Payment Settings Updated',
        targetType: 'settings',
        targetId: 'paymentConfig',
        targetLabel: 'Manual Payment Settings',
        summary: `Updated payment provider numbers and instructions (${enabledCount}/4 methods enabled, mode: ${config.isLiveNumbers ? 'Live' : 'Demo'}).`,
        newState: config.isLiveNumbers ? 'Live Numbers' : 'Demo Mode',
      },
      adminUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Delivery Notice ---
export function subscribeDeliveryNotice(
  onUpdate: (config: DeliveryNoticeConfig) => void
): () => void {
  const docRef = doc(db, 'settings', 'deliveryNotice');
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(DEFAULT_DELIVERY_NOTICE);
        return;
      }
      const d = snap.data();
      onUpdate({
        enabled: typeof d.enabled === 'boolean' ? d.enabled : true,
        title: String(d.title || DEFAULT_DELIVERY_NOTICE.title),
        estimatedTime: String(
          d.estimatedTime || DEFAULT_DELIVERY_NOTICE.estimatedTime
        ),
        description: String(
          d.description || DEFAULT_DELIVERY_NOTICE.description
        ),
        updatedBy: d.updatedBy ? String(d.updatedBy) : undefined,
        updatedAt:
          d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null,
      });
    },
    (error) => {
      console.warn('DeliveryNotice subscription fallback:', error);
      onUpdate(DEFAULT_DELIVERY_NOTICE);
    }
  );
}

export async function saveDeliveryNotice(
  config: Omit<DeliveryNoticeConfig, 'updatedBy' | 'updatedAt'>,
  adminUser: User
): Promise<void> {
  const path = 'settings/deliveryNotice';
  try {
    await setDoc(doc(db, 'settings', 'deliveryNotice'), {
      enabled: Boolean(config.enabled),
      title: config.title.trim().slice(0, 120) || DEFAULT_DELIVERY_NOTICE.title,
      estimatedTime:
        config.estimatedTime.trim().slice(0, 80) ||
        DEFAULT_DELIVERY_NOTICE.estimatedTime,
      description:
        config.description.trim().slice(0, 600) ||
        DEFAULT_DELIVERY_NOTICE.description,
      updatedBy: (adminUser.email || adminUser.uid).slice(0, 160),
      updatedAt: serverTimestamp(),
    });
    await recordAdminAuditLog(
      {
        action: 'Delivery Notice Updated',
        targetType: 'settings',
        targetId: 'deliveryNotice',
        targetLabel: 'Delivery Notice',
        summary: `Updated delivery notice (${config.enabled ? 'Enabled' : 'Disabled'} · Est. ${config.estimatedTime.trim()}).`,
        newState: config.enabled
          ? `Enabled (${config.estimatedTime.trim()})`
          : 'Disabled',
      },
      adminUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Message Templates (Admin-Only) ---
export function subscribeMessageTemplates(
  onUpdate: (config: MessageTemplatesConfig) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'settings/messageTemplates';
  return onSnapshot(
    doc(db, 'settings', 'messageTemplates'),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(DEFAULT_MESSAGE_TEMPLATES);
        return;
      }
      const d = snap.data();
      onUpdate({
        orderConfirmation: String(
          d.orderConfirmation || DEFAULT_MESSAGE_TEMPLATES.orderConfirmation
        ),
        paymentConfirmation: String(
          d.paymentConfirmation || DEFAULT_MESSAGE_TEMPLATES.paymentConfirmation
        ),
        orderProcessing: String(
          d.orderProcessing || DEFAULT_MESSAGE_TEMPLATES.orderProcessing
        ),
        orderCompleted: String(
          d.orderCompleted || DEFAULT_MESSAGE_TEMPLATES.orderCompleted
        ),
        updatedBy: d.updatedBy ? String(d.updatedBy) : undefined,
        updatedAt:
          d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null,
      });
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveMessageTemplates(
  config: Omit<MessageTemplatesConfig, 'updatedBy' | 'updatedAt'>,
  adminUser: User
): Promise<void> {
  const path = 'settings/messageTemplates';
  try {
    await setDoc(doc(db, 'settings', 'messageTemplates'), {
      orderConfirmation: config.orderConfirmation.trim().slice(0, 1000),
      paymentConfirmation: config.paymentConfirmation.trim().slice(0, 1000),
      orderProcessing: config.orderProcessing.trim().slice(0, 1000),
      orderCompleted: config.orderCompleted.trim().slice(0, 1000),
      updatedBy: (adminUser.email || adminUser.uid).slice(0, 160),
      updatedAt: serverTimestamp(),
    });
    await recordAdminAuditLog(
      {
        action: 'Message Templates Updated',
        targetType: 'settings',
        targetId: 'messageTemplates',
        targetLabel: 'Customer Message Templates',
        summary: 'Updated WhatsApp & customer notification message templates.',
        newState: 'Saved',
      },
      adminUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Packages Collection ---
function mapPackageDoc(
  id: string,
  d: Record<string, unknown>
): ManagedPackage {
  const rawFeatures = Array.isArray(d.features)
    ? d.features.map((f) => String(f)).filter(Boolean)
    : [];
  return {
    id,
    name: String(d.name ?? ''),
    shortLabel: String(d.shortLabel ?? ''),
    description: String(d.description ?? ''),
    priceAmount: Number(d.priceAmount ?? 3000),
    features: rawFeatures,
    imageUrl: String(d.imageUrl ?? ''),
    enabled: Boolean(d.enabled),
    featured: Boolean(d.featured),
    sortOrder: Number(d.sortOrder ?? 0),
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null,
    updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null,
  };
}

export function subscribePublicPackages(
  onUpdate: (packages: ManagedPackage[], fromFirestore: boolean) => void
): () => void {
  const q = query(collection(db, 'packages'), where('enabled', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate(DEFAULT_MANAGED_PACKAGES, false);
        return;
      }
      const list = snapshot.docs
        .map((snap) => mapPackageDoc(snap.id, snap.data()))
        .sort((a, b) => a.sortOrder - b.sortOrder || a.priceAmount - b.priceAmount);
      onUpdate(list, true);
    },
    (error) => {
      console.warn('Public packages subscription fallback:', error);
      onUpdate(DEFAULT_MANAGED_PACKAGES, false);
    }
  );
}

export function subscribeAllPackagesAdmin(
  onUpdate: (packages: ManagedPackage[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'packages';
  return onSnapshot(
    collection(db, 'packages'),
    (snapshot) => {
      const list = snapshot.docs
        .map((snap) => mapPackageDoc(snap.id, snap.data()))
        .sort((a, b) => a.sortOrder - b.sortOrder || a.priceAmount - b.priceAmount);
      onUpdate(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function slugifyPackageId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 44);
  const suffix = Math.random().toString(36).substring(2, 6);
  return `${base || 'pkg'}-${suffix}`;
}

export async function createManagedPackage(
  input: Omit<ManagedPackage, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  const id = (input.id?.trim() || slugifyPackageId(input.name)).slice(0, 64);
  const path = `packages/${id}`;
  const cleanFeatures = input.features
    .map((f) => f.trim().slice(0, 160))
    .filter(Boolean)
    .slice(0, 20);

  try {
    await setDoc(doc(db, 'packages', id), {
      id,
      name: input.name.trim().slice(0, 120),
      shortLabel: (input.shortLabel.trim() || input.name.trim()).slice(0, 60),
      description: input.description.trim().slice(0, 500),
      priceAmount: Math.max(100, Math.min(500000, Math.round(input.priceAmount))),
      features: cleanFeatures,
      imageUrl: sanitizeHttpsUrl(input.imageUrl).slice(0, 2048),
      enabled: Boolean(input.enabled),
      featured: Boolean(input.featured),
      sortOrder: Math.max(0, Math.min(1000, Math.round(input.sortOrder))),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const cleanPrice = Math.max(
      100,
      Math.min(500000, Math.round(input.priceAmount))
    );
    await recordAdminAuditLog(
      {
        action: 'Package Created',
        targetType: 'package',
        targetId: id,
        targetLabel: input.name.trim(),
        summary: `Created package "${input.name.trim()}" priced at ৳${cleanPrice.toLocaleString('en-US')}.`,
        newState: `৳${cleanPrice.toLocaleString('en-US')} (${input.enabled ? 'Enabled' : 'Disabled'})`,
      },
      auth.currentUser
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateManagedPackage(
  id: string,
  input: Omit<ManagedPackage, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `packages/${id}`;
  const cleanFeatures = input.features
    .map((f) => f.trim().slice(0, 160))
    .filter(Boolean)
    .slice(0, 20);
  const cleanPrice = Math.max(
    100,
    Math.min(500000, Math.round(input.priceAmount))
  );

  try {
    await updateDoc(doc(db, 'packages', id), {
      name: input.name.trim().slice(0, 120),
      shortLabel: (input.shortLabel.trim() || input.name.trim()).slice(0, 60),
      description: input.description.trim().slice(0, 500),
      priceAmount: cleanPrice,
      features: cleanFeatures,
      imageUrl: sanitizeHttpsUrl(input.imageUrl).slice(0, 2048),
      enabled: Boolean(input.enabled),
      featured: Boolean(input.featured),
      sortOrder: Math.max(0, Math.min(1000, Math.round(input.sortOrder))),
      updatedAt: serverTimestamp(),
    });
    await recordAdminAuditLog(
      {
        action: 'Package Updated',
        targetType: 'package',
        targetId: id,
        targetLabel: input.name.trim(),
        summary: `Updated package "${input.name.trim()}" (৳${cleanPrice.toLocaleString('en-US')}, ${input.enabled ? 'Enabled' : 'Disabled'}${input.featured ? ', Featured' : ''}).`,
        newState: `৳${cleanPrice.toLocaleString('en-US')}`,
      },
      auth.currentUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteManagedPackage(id: string): Promise<void> {
  const path = `packages/${id}`;
  try {
    await deleteDoc(doc(db, 'packages', id));
    await recordAdminAuditLog(
      {
        action: 'Package Deleted',
        targetType: 'package',
        targetId: id,
        targetLabel: id,
        summary: `Deleted package "${id}" from storefront catalog (existing orders retain original snapshots).`,
        newState: 'Deleted',
      },
      auth.currentUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function setFeaturedPackageExclusive(
  targetId: string,
  allPackages: ManagedPackage[]
): Promise<void> {
  const path = `packages/${targetId}`;
  try {
    const batch = writeBatch(db);
    for (const pkg of allPackages) {
      const nextFeatured = pkg.id === targetId;
      if (pkg.featured !== nextFeatured) {
        batch.update(doc(db, 'packages', pkg.id), {
          featured: nextFeatured,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
    const targetPkg = allPackages.find((p) => p.id === targetId);
    await recordAdminAuditLog(
      {
        action: 'Package Updated',
        targetType: 'package',
        targetId,
        targetLabel: targetPkg?.name || targetId,
        summary: `Set "${targetPkg?.name || targetId}" as the featured storefront package.`,
        newState: 'Featured',
      },
      auth.currentUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedDefaultPackagesToFirestore(): Promise<void> {
  const path = 'packages';
  try {
    const batch = writeBatch(db);
    for (const pkg of DEFAULT_MANAGED_PACKAGES) {
      batch.set(doc(db, 'packages', pkg.id), {
        id: pkg.id,
        name: pkg.name,
        shortLabel: pkg.shortLabel,
        description: pkg.description,
        priceAmount: pkg.priceAmount,
        features: pkg.features,
        imageUrl: pkg.imageUrl,
        enabled: pkg.enabled,
        featured: pkg.featured,
        sortOrder: pkg.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
