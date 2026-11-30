import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { User } from 'firebase/auth';
import {
  ORDER_PACKAGES,
  PAYMENT_METHODS,
  PaymentMethodId,
} from '../data/orderConfig';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  storage,
} from '../firebase';
import { recordAdminAuditLog } from './auditLogService';

export type PaymentStatus =
  | 'Payment Verification Pending'
  | 'Verified'
  | 'Payment Rejected';

export type OrderStatus =
  | 'Payment Verification Pending'
  | 'Payment Rejected'
  | 'Paid'
  | 'Processing'
  | 'Completed'
  | 'Order Rejected';

export const ALL_PAYMENT_STATUSES: PaymentStatus[] = [
  'Payment Verification Pending',
  'Verified',
  'Payment Rejected',
];

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Payment Verification Pending',
  'Payment Rejected',
  'Paid',
  'Processing',
  'Completed',
  'Order Rejected',
];

export interface OrderFormValues {
  packageId: string;
  fullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  imoNumber: string;
  paymentMethod: PaymentMethodId | '';
  senderMobileNumber: string;
  transactionId: string;
  screenshotFileName: string | null;
  screenshotFileSize: number | null;
}

export interface OrderValidationErrors {
  packageId?: string;
  fullName?: string;
  mobileNumber?: string;
  whatsappNumber?: string;
  imoNumber?: string;
  paymentMethod?: string;
  senderMobileNumber?: string;
  transactionId?: string;
  screenshot?: string;
}

export interface SubmittedOrderRecord {
  requestId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  submittedAtIso: string;
  packageId: string;
  packageName: string;
  payableAmount: number;
  customer: {
    fullName: string;
    mobileNumber: string;
    whatsappNumber: string;
    imoNumber: string | null;
  };
  payment: {
    methodId: PaymentMethodId;
    methodName: string;
    destinationDemoNumber: string;
    senderMobileNumber: string;
    transactionId: string;
    screenshotFileName: string | null;
    screenshotUrl: string | null;
  };
  persistenceMode: 'firestore' | 'frontend-demo';
}

export interface FirestoreOrderRecord {
  id: string;
  requestId: string;
  packageId: string;
  packageName: string;
  payableAmount: number;
  customerName: string;
  mobileNumber: string;
  whatsappNumber: string;
  imoNumber: string;
  paymentMethodId: PaymentMethodId;
  paymentMethodName: string;
  destinationNumber: string;
  senderMobileNumber: string;
  transactionId: string;
  screenshotUrl: string;
  screenshotFileName: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  adminNotes: string;
  verifiedBy?: string;
  verifiedByEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentSettingsConfig {
  bkashNumber: string;
  nagadNumber: string;
  rocketNumber: string;
  upayNumber: string;
  isLiveNumbers: boolean;
  supportWhatsapp: string;
  updatedBy?: string;
  updatedAt?: Date | null;
}

export interface AdminAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  active: boolean;
  createdAt: Date | null;
}

export interface OrderTrackingResult {
  requestId: string;
  packageName: string;
  payableAmount: number;
  paymentMethodName: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

const BD_PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export function normalizePhoneInput(raw: string): string {
  return raw.replace(/[\s-]/g, '').trim();
}

/**
 * Normalizes Bangladesh mobile numbers consistently to 11-digit `01XXXXXXXXX` form
 * so `+88017...`, `88017...`, and `017...` always produce the same lookup key.
 */
export function normalizePhoneForLookup(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 13 && digits.startsWith('8801')) {
    return digits.slice(2);
  }
  return digits;
}

export async function computeOrderTrackingKey(
  requestId: string,
  mobileNumber: string
): Promise<string> {
  const normalizedId = requestId.trim().toUpperCase();
  const normalizedPhone = normalizePhoneForLookup(mobileNumber);
  const input = `${normalizedId}:${normalizedPhone}`;
  const encoded = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function lookupOrderForTracking(
  requestId: string,
  mobileNumber: string
): Promise<OrderTrackingResult | null> {
  const trackingKey = await computeOrderTrackingKey(requestId, mobileNumber);
  const snap = await getDoc(doc(db, 'orderTracking', trackingKey));
  if (!snap.exists()) return null;

  const d = snap.data();
  return {
    requestId: String(d.requestId ?? requestId.trim().toUpperCase()),
    packageName: String(d.packageName ?? ''),
    payableAmount: Number(d.payableAmount ?? 0),
    paymentMethodName: String(d.paymentMethodName ?? ''),
    paymentStatus: (d.paymentStatus ??
      'Payment Verification Pending') as PaymentStatus,
    orderStatus: (d.orderStatus ??
      'Payment Verification Pending') as OrderStatus,
    createdAt:
      d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date(),
    updatedAt:
      d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : new Date(),
  };
}

export function isValidPhoneNumber(raw: string): boolean {
  const normalized = normalizePhoneInput(raw);
  return BD_PHONE_REGEX.test(normalized);
}

export function formatWhatsAppUrl(phone: string, prefillText?: string): string {
  const digits = phone.replace(/\D/g, '');
  const international = digits.startsWith('88')
    ? digits
    : digits.startsWith('0')
      ? `88${digits}`
      : digits;
  const queryText = prefillText ? `?text=${encodeURIComponent(prefillText)}` : '';
  return `https://wa.me/${international}${queryText}`;
}

export function validateOrderForm(
  values: OrderFormValues,
  availablePackageIds?: string[]
): OrderValidationErrors {
  const errors: OrderValidationErrors = {};

  const validIds =
    availablePackageIds && availablePackageIds.length > 0
      ? availablePackageIds
      : ORDER_PACKAGES.map((p) => p.id);
  if (!validIds.includes(values.packageId)) {
    errors.packageId = 'Please select a package to continue.';
  }

  const trimmedName = values.fullName.trim();
  if (!trimmedName) {
    errors.fullName = 'Please enter your full name.';
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.fullName = 'Full name must be between 2 and 100 characters.';
  }

  if (!values.mobileNumber.trim()) {
    errors.mobileNumber = 'Please enter your mobile number.';
  } else if (!isValidPhoneNumber(values.mobileNumber)) {
    errors.mobileNumber = 'Enter a valid mobile number (e.g., 017XXXXXXXX).';
  }

  if (!values.whatsappNumber.trim()) {
    errors.whatsappNumber = 'Please enter your WhatsApp number.';
  } else if (!isValidPhoneNumber(values.whatsappNumber)) {
    errors.whatsappNumber = 'Enter a valid WhatsApp number (e.g., 017XXXXXXXX).';
  }

  if (values.imoNumber.trim() && !isValidPhoneNumber(values.imoNumber)) {
    errors.imoNumber = 'Enter a valid IMO number or leave this field blank.';
  }

  if (!values.paymentMethod) {
    errors.paymentMethod =
      'Please choose a manual payment method (bKash, Nagad, Rocket, or Upay).';
  }

  if (!values.senderMobileNumber.trim()) {
    errors.senderMobileNumber =
      'Please enter the mobile number used to send payment.';
  } else if (!isValidPhoneNumber(values.senderMobileNumber)) {
    errors.senderMobileNumber =
      'Enter a valid sender mobile number (e.g., 017XXXXXXXX).';
  }

  const trimmedTrx = values.transactionId.trim();
  if (!trimmedTrx) {
    errors.transactionId = 'Please enter your payment Transaction ID (TrxID).';
  } else if (
    trimmedTrx.length < 5 ||
    trimmedTrx.length > 64 ||
    !/^[A-Za-z0-9_-]+$/.test(trimmedTrx)
  ) {
    errors.transactionId =
      'Transaction ID should be 5–64 letters or numbers without spaces.';
  }

  return errors;
}

export function generateTemporaryRequestId(): string {
  const now = new Date();
  const datePart = `${now.getFullYear().toString().slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `AB-${datePart}-${randomPart}`;
}

async function uploadPaymentScreenshot(
  requestId: string,
  file: File
): Promise<string> {
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storageRef = ref(
      storage,
      `payment-screenshots/${requestId}/${Date.now()}_${safeName}`
    );
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
    });
    const url = await getDownloadURL(snapshot.ref);
    return url.slice(0, 2048);
  } catch (error) {
    // If Firebase Storage rules or bucket are not configured for public uploads yet,
    // gracefully continue saving the Firestore order with the filename metadata.
    console.warn(
      'Payment screenshot upload to Firebase Storage skipped or unavailable:',
      error
    );
    return '';
  }
}

export async function fetchLivePaymentSettings(): Promise<PaymentSettingsConfig | null> {
  const settingsPath = 'settings/paymentConfig';
  try {
    const snap = await getDoc(doc(db, 'settings', 'paymentConfig'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      bkashNumber: String(data.bkashNumber ?? ''),
      nagadNumber: String(data.nagadNumber ?? ''),
      rocketNumber: String(data.rocketNumber ?? ''),
      upayNumber: String(data.upayNumber ?? ''),
      isLiveNumbers: Boolean(data.isLiveNumbers),
      supportWhatsapp: String(data.supportWhatsapp ?? ''),
      updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
      updatedAt:
        data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
    };
  } catch (error) {
    // Public checkout falls back gracefully if settings doc is not created yet
    console.warn(`Could not read ${settingsPath}:`, error);
    return null;
  }
}

export async function savePaymentSettings(
  config: Omit<PaymentSettingsConfig, 'updatedAt' | 'updatedBy'>,
  adminUser: User
): Promise<void> {
  const settingsPath = 'settings/paymentConfig';
  try {
    await setDoc(doc(db, 'settings', 'paymentConfig'), {
      bkashNumber: config.bkashNumber.trim().slice(0, 40),
      nagadNumber: config.nagadNumber.trim().slice(0, 40),
      rocketNumber: config.rocketNumber.trim().slice(0, 40),
      upayNumber: config.upayNumber.trim().slice(0, 40),
      isLiveNumbers: Boolean(config.isLiveNumbers),
      supportWhatsapp: config.supportWhatsapp.trim().slice(0, 40),
      updatedBy: (adminUser.email || adminUser.uid).slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, settingsPath);
  }
}

export async function submitOrderRequest(
  values: OrderFormValues,
  options?: {
    screenshotFile?: File | null;
    destinationNumber?: string;
    selectedPackage?: { id: string; name: string; priceAmount: number };
  }
): Promise<SubmittedOrderRecord> {
  const selectedPkg =
    options?.selectedPackage ??
    ORDER_PACKAGES.find((p) => p.id === values.packageId);
  const selectedMethod = PAYMENT_METHODS.find(
    (m) => m.id === values.paymentMethod
  );

  if (!selectedPkg || !selectedMethod) {
    throw new Error('Selected package or payment method is invalid.');
  }

  const requestId = generateTemporaryRequestId();
  const destinationNumber = (
    options?.destinationNumber || selectedMethod.demoNumber
  )
    .trim()
    .slice(0, 40);

  let screenshotUrl = '';
  if (options?.screenshotFile) {
    screenshotUrl = await uploadPaymentScreenshot(
      requestId,
      options.screenshotFile
    );
  }

  const normalizedCustomerName = values.fullName.trim().slice(0, 100);
  const normalizedMobile = normalizePhoneInput(values.mobileNumber).slice(0, 20);
  const normalizedWhatsapp = normalizePhoneInput(values.whatsappNumber).slice(
    0,
    20
  );
  const normalizedImo = values.imoNumber.trim()
    ? normalizePhoneInput(values.imoNumber).slice(0, 20)
    : '';
  const normalizedSender = normalizePhoneInput(values.senderMobileNumber).slice(
    0,
    20
  );
  const normalizedTrx = values.transactionId.trim().toUpperCase().slice(0, 64);
  const normalizedFileName = (values.screenshotFileName || '').slice(0, 180);

  const firestorePayload = {
    requestId,
    packageId: selectedPkg.id,
    packageName: selectedPkg.name.slice(0, 120),
    payableAmount: selectedPkg.priceAmount,
    customerName: normalizedCustomerName,
    mobileNumber: normalizedMobile,
    whatsappNumber: normalizedWhatsapp,
    imoNumber: normalizedImo,
    paymentMethodId: selectedMethod.id,
    paymentMethodName: selectedMethod.name,
    destinationNumber,
    senderMobileNumber: normalizedSender,
    transactionId: normalizedTrx,
    screenshotUrl,
    screenshotFileName: normalizedFileName,
    paymentStatus: 'Payment Verification Pending' as PaymentStatus,
    orderStatus: 'Payment Verification Pending' as OrderStatus,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const trackingKey = await computeOrderTrackingKey(
    requestId,
    normalizedMobile
  );
  const trackingPayload = {
    requestId,
    packageName: selectedPkg.name.slice(0, 120),
    payableAmount: selectedPkg.priceAmount,
    paymentMethodName: selectedMethod.name,
    paymentStatus: 'Payment Verification Pending' as PaymentStatus,
    orderStatus: 'Payment Verification Pending' as OrderStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docPath = `orders/${requestId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', requestId), firestorePayload);
    batch.set(doc(db, 'orderTracking', trackingKey), trackingPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  return {
    requestId,
    status: 'Payment Verification Pending',
    paymentStatus: 'Payment Verification Pending',
    submittedAtIso: new Date().toISOString(),
    packageId: selectedPkg.id,
    packageName: selectedPkg.name,
    payableAmount: selectedPkg.priceAmount,
    customer: {
      fullName: normalizedCustomerName,
      mobileNumber: normalizedMobile,
      whatsappNumber: normalizedWhatsapp,
      imoNumber: normalizedImo || null,
    },
    payment: {
      methodId: selectedMethod.id,
      methodName: selectedMethod.name,
      destinationDemoNumber: destinationNumber,
      senderMobileNumber: normalizedSender,
      transactionId: normalizedTrx,
      screenshotFileName: normalizedFileName || null,
      screenshotUrl: screenshotUrl || null,
    },
    persistenceMode: 'firestore',
  };
}

export const AUTHORIZED_ADMIN_EMAIL = 'support.rjworld@gmail.com';

/**
 * Verifies admin authorization strictly against the authorized admin email
 * and Firestore Security Rules (no hardcoded credentials in frontend).
 */
export async function verifyAdminAuthorization(user: User): Promise<boolean> {
  const email = user.email?.trim().toLowerCase();
  if (email !== AUTHORIZED_ADMIN_EMAIL) return false;
  if (!user.emailVerified) return false;
  try {
    // Probe admin-only /orders list permission enforced by firestore.rules
    await getDocs(query(collection(db, 'orders'), limit(1)));
    return true;
  } catch {
    return false;
  }
}

export function subscribeToOrders(
  onUpdate: (orders: FirestoreOrderRecord[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'orders';
  const ordersQuery = query(
    collection(db, 'orders'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const records: FirestoreOrderRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          requestId: String(d.requestId ?? docSnap.id),
          packageId: String(d.packageId ?? ''),
          packageName: String(d.packageName ?? ''),
          payableAmount: Number(d.payableAmount ?? 0),
          customerName: String(d.customerName ?? ''),
          mobileNumber: String(d.mobileNumber ?? ''),
          whatsappNumber: String(d.whatsappNumber ?? ''),
          imoNumber: String(d.imoNumber ?? ''),
          paymentMethodId: (d.paymentMethodId ?? 'bkash') as PaymentMethodId,
          paymentMethodName: String(d.paymentMethodName ?? ''),
          destinationNumber: String(d.destinationNumber ?? ''),
          senderMobileNumber: String(d.senderMobileNumber ?? ''),
          transactionId: String(d.transactionId ?? ''),
          screenshotUrl: String(d.screenshotUrl ?? ''),
          screenshotFileName: String(d.screenshotFileName ?? ''),
          paymentStatus: (d.paymentStatus ??
            'Payment Verification Pending') as PaymentStatus,
          orderStatus: (d.orderStatus ??
            'Payment Verification Pending') as OrderStatus,
          adminNotes: String(d.adminNotes ?? ''),
          verifiedBy: d.verifiedBy ? String(d.verifiedBy) : undefined,
          verifiedByEmail: d.verifiedByEmail
            ? String(d.verifiedByEmail)
            : undefined,
          createdAt:
            d.createdAt instanceof Timestamp
              ? d.createdAt.toDate()
              : new Date(),
          updatedAt:
            d.updatedAt instanceof Timestamp
              ? d.updatedAt.toDate()
              : new Date(),
        };
      });
      onUpdate(records);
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

export async function updateOrderByAdmin(
  orderId: string,
  updates: {
    paymentStatus: PaymentStatus;
    orderStatus: OrderStatus;
    adminNotes: string;
  },
  adminUser: User,
  existingOrder?: FirestoreOrderRecord
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      paymentStatus: updates.paymentStatus,
      orderStatus: updates.orderStatus,
      adminNotes: updates.adminNotes.trim().slice(0, 1000),
      verifiedBy: adminUser.uid.slice(0, 128),
      verifiedByEmail: (adminUser.email || '').slice(0, 160),
      updatedAt: serverTimestamp(),
    });

    // Sync zero-PII public order tracking record
    if (existingOrder) {
      try {
        const trackingKey = await computeOrderTrackingKey(
          existingOrder.requestId,
          existingOrder.mobileNumber
        );
        const trackingRef = doc(db, 'orderTracking', trackingKey);
        const trackingSnap = await getDoc(trackingRef);
        if (trackingSnap.exists()) {
          await updateDoc(trackingRef, {
            paymentStatus: updates.paymentStatus,
            orderStatus: updates.orderStatus,
            updatedAt: serverTimestamp(),
          });
        } else {
          // Backfill tracking doc for orders created before Phase 05
          await setDoc(trackingRef, {
            requestId: existingOrder.requestId,
            packageName: existingOrder.packageName.slice(0, 120),
            payableAmount: existingOrder.payableAmount,
            paymentMethodName: existingOrder.paymentMethodName,
            paymentStatus: updates.paymentStatus,
            orderStatus: updates.orderStatus,
            createdAt: Timestamp.fromDate(existingOrder.createdAt),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (trackingErr) {
        console.warn('Could not sync orderTracking document:', trackingErr);
      }

      // Record immutable admin audit log entries for payment & status changes
      const prevPayment = existingOrder.paymentStatus;
      const prevOrder = existingOrder.orderStatus;

      if (updates.paymentStatus !== prevPayment) {
        if (updates.paymentStatus === 'Verified') {
          await recordAdminAuditLog(
            {
              action: 'Payment Approved',
              targetType: 'order',
              targetId: existingOrder.requestId,
              targetLabel: `${existingOrder.requestId} (${existingOrder.customerName})`,
              summary: `Approved ${existingOrder.paymentMethodName} payment (${existingOrder.transactionId}) for ${existingOrder.packageName}.`,
              previousState: prevPayment,
              newState: updates.paymentStatus,
            },
            adminUser
          );
        } else if (updates.paymentStatus === 'Payment Rejected') {
          await recordAdminAuditLog(
            {
              action: 'Payment Rejected',
              targetType: 'order',
              targetId: existingOrder.requestId,
              targetLabel: `${existingOrder.requestId} (${existingOrder.customerName})`,
              summary: `Rejected ${existingOrder.paymentMethodName} payment (${existingOrder.transactionId}).`,
              previousState: prevPayment,
              newState: updates.paymentStatus,
            },
            adminUser
          );
        }
      }

      if (updates.orderStatus !== prevOrder) {
        await recordAdminAuditLog(
          {
            action: 'Order Status Changed',
            targetType: 'order',
            targetId: existingOrder.requestId,
            targetLabel: `${existingOrder.requestId} (${existingOrder.customerName})`,
            summary: `Changed order status from "${prevOrder}" to "${updates.orderStatus}".`,
            previousState: prevOrder,
            newState: updates.orderStatus,
          },
          adminUser
        );
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToAdminAccounts(
  onUpdate: (admins: AdminAccountRecord[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'admins';
  return onSnapshot(
    collection(db, 'admins'),
    (snapshot) => {
      const records: AdminAccountRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: docSnap.id,
          email: String(d.email ?? ''),
          displayName: String(d.displayName ?? ''),
          role: 'admin',
          active: Boolean(d.active),
          createdAt:
            d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null,
        };
      });
      onUpdate(records);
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

export async function addAdminAccount(input: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<void> {
  const cleanUid = input.uid.trim();
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: input.email.trim().slice(0, 160),
      displayName: input.displayName.trim().slice(0, 100),
      role: 'admin',
      active: true,
      createdAt: serverTimestamp(),
    });
    await recordAdminAuditLog(
      {
        action: 'Admin Account Updated',
        targetType: 'admin',
        targetId: cleanUid,
        targetLabel: input.email.trim(),
        summary: `Authorized admin account ${input.email.trim()} (${input.displayName.trim()}).`,
        previousState: 'Not authorized',
        newState: 'Active Admin',
      },
      auth.currentUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminAccount(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
    await recordAdminAuditLog(
      {
        action: 'Admin Account Updated',
        targetType: 'admin',
        targetId: uid,
        targetLabel: uid,
        summary: `Revoked admin access for UID ${uid}.`,
        previousState: 'Active Admin',
        newState: 'Removed',
      },
      auth.currentUser
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
