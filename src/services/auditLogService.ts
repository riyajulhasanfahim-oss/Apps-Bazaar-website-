import {
  Timestamp,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';

export type AuditAction =
  | 'Payment Approved'
  | 'Payment Rejected'
  | 'Order Status Changed'
  | 'Package Created'
  | 'Package Updated'
  | 'Package Deleted'
  | 'Payment Settings Updated'
  | 'Website Settings Updated'
  | 'Delivery Notice Updated'
  | 'Message Templates Updated'
  | 'Admin Account Updated';

export type AuditTargetType = 'order' | 'package' | 'settings' | 'admin';

export interface AuditLogRecord {
  id: string;
  action: AuditAction;
  targetType: AuditTargetType;
  targetId: string;
  targetLabel: string;
  summary: string;
  previousState: string;
  newState: string;
  adminUid: string;
  adminEmail: string;
  createdAt: Date;
}

export interface AuditLogInput {
  action: AuditAction;
  targetType: AuditTargetType;
  targetId: string;
  targetLabel: string;
  summary: string;
  previousState?: string;
  newState?: string;
}

function generateAuditLogId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).substring(2, 8);
  return `aud_${ts}_${rand}`;
}

function mapAuditDoc(id: string, d: Record<string, unknown>): AuditLogRecord {
  return {
    id,
    action: String(d.action ?? 'Order Status Changed') as AuditAction,
    targetType: String(d.targetType ?? 'order') as AuditTargetType,
    targetId: String(d.targetId ?? ''),
    targetLabel: String(d.targetLabel ?? ''),
    summary: String(d.summary ?? ''),
    previousState: String(d.previousState ?? ''),
    newState: String(d.newState ?? ''),
    adminUid: String(d.adminUid ?? ''),
    adminEmail: String(d.adminEmail ?? ''),
    createdAt:
      d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date(),
  };
}

/**
 * Records an immutable admin audit log entry in `/auditLogs/{logId}`.
 * Non-fatal on write error so a secondary audit write never masks a completed primary update.
 */
export async function recordAdminAuditLog(
  entry: AuditLogInput,
  adminUser?: User | null
): Promise<void> {
  const actor = adminUser ?? auth.currentUser;
  if (!actor || !actor.uid) return;

  const logId = generateAuditLogId();
  const safeTargetId = entry.targetId.trim().slice(0, 128) || 'system';
  const safeTargetLabel =
    entry.targetLabel.trim().slice(0, 160) || safeTargetId;
  const safeSummary = entry.summary.trim().slice(0, 500) || entry.action;

  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      action: entry.action,
      targetType: entry.targetType,
      targetId: safeTargetId,
      targetLabel: safeTargetLabel,
      summary: safeSummary,
      previousState: (entry.previousState ?? '').trim().slice(0, 200),
      newState: (entry.newState ?? '').trim().slice(0, 200),
      adminUid: actor.uid.slice(0, 128),
      adminEmail: (actor.email || actor.uid).slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Could not write admin audit log entry:', error);
  }
}

export function subscribeAuditLogs(
  onUpdate: (logs: AuditLogRecord[]) => void,
  onError: (err: Error) => void,
  maxItems = 200
): () => void {
  const path = 'auditLogs';
  const q = query(
    collection(db, 'auditLogs'),
    orderBy('createdAt', 'desc'),
    limit(maxItems)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records = snapshot.docs.map((snap) =>
        mapAuditDoc(snap.id, snap.data())
      );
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

/**
 * Subscribes to audit logs for a specific order Request ID.
 * Sorts client-side to avoid requiring a custom Firestore composite index.
 */
export function subscribeOrderAuditLogs(
  requestId: string,
  onUpdate: (logs: AuditLogRecord[]) => void
): () => void {
  const q = query(
    collection(db, 'auditLogs'),
    where('targetId', '==', requestId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records = snapshot.docs
        .map((snap) => mapAuditDoc(snap.id, snap.data()))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      onUpdate(records);
    },
    (error) => {
      console.warn(`Order audit log subscription warning (${requestId}):`, error);
      onUpdate([]);
    }
  );
}
