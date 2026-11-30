# Apps Bazaar Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: All unmatched paths are explicitly denied (`allow read, write: if false;`).
2. **PII Isolation**: Customer orders (`/orders/{orderId}`) contain PII (`customerName`, `mobileNumber`, `whatsappNumber`, `imoNumber`, `senderMobileNumber`, `transactionId`). Public users and non-admin signed-in users CANNOT read (`get` or `list`), update, or delete any order.
3. **No Auto-Verification on Create**: Public customer order submissions (`/orders/{orderId}`) MUST strictly set `paymentStatus == 'Payment Verification Pending'`, `orderStatus == 'Payment Verification Pending'`, `adminNotes == ''`, exact server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and valid package/amount bounds.
4. **No Public Admin Registration**: Non-admins CANNOT create, update, or delete documents in `/admins/{adminId}`.
5. **Email Verification Required**: Any admin identity check using `request.auth.token.email` MUST enforce `request.auth.token.email_verified == true`.
6. **Immutable Order Details**: Even during admin updates on `/orders/{orderId}`, core customer and payment submission fields (`requestId`, `packageId`, `payableAmount`, `customerName`, `mobileNumber`, `whatsappNumber`, `transactionId`, `createdAt`, etc.) remain immutable via `affectedKeys().hasOnly(...)` and equality checks.
7. **Zero-PII Public Order Tracking**: Public order tracking uses `/orderTracking/{trackingKey}` where `trackingKey` is `SHA-256(requestId:normalizedPhone)` (64-char hex). `list` is strictly forbidden, documents hold zero PII, public `create` requires an atomic sibling `/orders/{requestId}` document in pending state, and only admins may update status fields.
8. **Append-Only Admin Audit Logs**: `/auditLogs/{logId}` is strictly admin-only read/create, enforces `adminUid == request.auth.uid` and `createdAt == request.time`, and forbids all updates and deletes.

## 2. The Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Approved Payment on Create**: Unauthenticated user creates `/orders/AB-FAKE-01` with `paymentStatus: "Verified"` and `orderStatus: "Paid"`.
2. **Shadow Field Injection on Create**: Customer creates `/orders/AB-FAKE-02` with extra ghost field `isApproved: true` or `verifiedBy: "admin"`.
3. **Price Manipulation on Create**: Customer creates `/orders/AB-FAKE-03` with `packageId: "starter-smm-bundle"` and `payableAmount: 1` (mismatching package price 1400).
4. **Timestamp Forgery on Create**: Customer creates `/orders/AB-FAKE-04` with a client-forged `createdAt` timestamp instead of `request.time`.
5. **ID Poisoning**: Customer creates `/orders/../../admin_poison_1500_chars...` failing `isValidId(orderId)` or `requestId != orderId`.
6. **Public PII Read (`get`)**: Unauthenticated or non-admin authenticated user attempts `getDoc(doc(db, 'orders', 'AB-261129-12345'))`.
7. **Public PII Scrape (`list`)**: Unauthenticated or non-admin authenticated user attempts `getDocs(collection(db, 'orders'))`.
8. **Privilege Escalation (Self-Admin)**: Authenticated non-admin user attempts `setDoc(doc(db, 'admins', uid), { uid, email, role: 'admin', active: true })`.
9. **Unverified Admin Email Spoof**: User with matching admin email but `email_verified: false` attempts to list `/orders`.
10. **Non-Admin Payment Verification**: Non-admin authenticated user attempts `updateDoc(doc(db, 'orders', id), { paymentStatus: 'Verified', orderStatus: 'Paid' })`.
11. **Admin Core Field Tampering**: Admin attempts to mutate immutable `payableAmount` or `transactionId` on an existing order.
12. **Value Poisoning on Update**: Admin attempts to update `orderStatus` to an invalid enum string or inject a >1000-char `adminNotes` payload.
