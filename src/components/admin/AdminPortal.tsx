import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import {
  AUTHORIZED_ADMIN_EMAIL,
  verifyAdminAuthorization,
} from '../../services/orderService';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminDashboard } from './AdminDashboard';

interface AdminPortalProps {
  onBackHome: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ onBackHome }) => {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checkingRole, setCheckingRole] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const evaluateUser = useCallback(async (user: User | null) => {
    if (!user) {
      setCurrentUser(null);
      setIsAuthorizedAdmin(false);
      setCheckingRole(false);
      setAuthReady(true);
      return;
    }

    const email = user.email?.trim().toLowerCase() ?? '';
    if (email !== AUTHORIZED_ADMIN_EMAIL) {
      setCheckingRole(false);
      setIsAuthorizedAdmin(false);
      setCurrentUser(null);
      setSessionNotice(
        'Access denied. Only the authorized administrator account can log in.'
      );
      try {
        await signOut(auth);
      } catch {
        // Ignore sign-out race conditions
      }
      setAuthReady(true);
      return;
    }

    setCurrentUser(user);
    setSessionNotice(null);

    if (!user.emailVerified) {
      setIsAuthorizedAdmin(false);
      setCheckingRole(false);
      setAuthReady(true);
      return;
    }

    setCheckingRole(true);
    const allowed = await verifyAdminAuthorization(user);
    setIsAuthorizedAdmin(allowed);
    setCheckingRole(false);
    setAuthReady(true);
  }, []);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      await evaluateUser(user);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [evaluateUser]);

  const handleRecheckAuth = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) {
      await evaluateUser(null);
      return;
    }
    setCheckingRole(true);
    try {
      await user.reload();
      await user.getIdToken(true);
    } catch {
      // Fall through to re-evaluate current state
    }
    await evaluateUser(auth.currentUser);
  }, [evaluateUser]);

  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#080D26] text-white p-6">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF2485] mb-3" />
        <p className="text-sm font-semibold text-white/80">
          Verifying administrator access...
        </p>
      </div>
    );
  }

  const pendingVerificationUser =
    currentUser &&
    currentUser.email?.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL &&
    !currentUser.emailVerified
      ? currentUser
      : null;

  if (!currentUser || !isAuthorizedAdmin) {
    return (
      <AdminLoginPage
        pendingVerificationUser={pendingVerificationUser}
        sessionNotice={sessionNotice}
        onRecheckAuth={handleRecheckAuth}
        onBackHome={onBackHome}
      />
    );
  }

  return <AdminDashboard adminUser={currentUser} onBackHome={onBackHome} />;
};
