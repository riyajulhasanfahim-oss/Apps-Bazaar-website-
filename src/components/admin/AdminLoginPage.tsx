import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  User,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { BrandLogo } from '../BrandLogo';
import { auth } from '../../firebase';
import { AUTHORIZED_ADMIN_EMAIL } from '../../services/orderService';

interface AdminLoginPageProps {
  pendingVerificationUser: User | null;
  sessionNotice?: string | null;
  onRecheckAuth: () => Promise<void>;
  onBackHome: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  pendingVerificationUser,
  sessionNotice,
  onRecheckAuth,
  onBackHome,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [sendingVerify, setSendingVerify] = useState(false);
  const [verifySentMsg, setVerifySentMsg] = useState<string | null>(null);
  const [verifyErrorMsg, setVerifyErrorMsg] = useState<string | null>(null);
  const [rechecking, setRechecking] = useState(false);

  const handleEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signingIn) return;

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    // Strictly reject any email other than the single authorized admin email
    if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL) {
      setErrorMsg('Invalid email or password.');
      return;
    }

    setSigningIn(true);
    setErrorMsg(null);
    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );
      if (
        credential.user.email?.trim().toLowerCase() !== AUTHORIZED_ADMIN_EMAIL
      ) {
        await signOut(auth);
        setErrorMsg('Invalid email or password.');
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';

      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'Email/Password login is not enabled yet in Firebase Console. Enable Email/Password under Authentication → Sign-in method, then add the admin account.'
        );
      } else if (code === 'auth/too-many-requests') {
        setErrorMsg(
          'Too many failed login attempts. Please wait a few minutes and try again.'
        );
      } else if (code === 'auth/network-request-failed') {
        setErrorMsg('Network error. Please check your internet connection.');
      } else {
        setErrorMsg('Invalid email or password.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSendVerificationEmail = async () => {
    if (!pendingVerificationUser || sendingVerify) return;
    setSendingVerify(true);
    setVerifyErrorMsg(null);
    setVerifySentMsg(null);
    try {
      await sendEmailVerification(pendingVerificationUser);
      setVerifySentMsg(
        `Verification link sent to ${pendingVerificationUser.email}. Open your inbox, click the verification link, then click "I Have Verified — Continue".`
      );
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/too-many-requests') {
        setVerifyErrorMsg(
          'A verification email was already sent recently. Please check your inbox or spam folder.'
        );
      } else {
        setVerifyErrorMsg(
          'Could not send verification email right now. Please try again shortly.'
        );
      }
    } finally {
      setSendingVerify(false);
    }
  };

  const handleRecheck = async () => {
    if (rechecking) return;
    setRechecking(true);
    setVerifyErrorMsg(null);
    try {
      await onRecheckAuth();
      if (auth.currentUser && !auth.currentUser.emailVerified) {
        setVerifyErrorMsg(
          'Email is not verified yet. Please click the verification link in your inbox first.'
        );
      }
    } finally {
      setRechecking(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    setVerifySentMsg(null);
    setVerifyErrorMsg(null);
    await signOut(auth);
  };

  const activeError = errorMsg || sessionNotice;

  return (
    <div className="min-h-screen flex flex-col bg-[#080D26] text-white">
      {/* Subtle Top Bar */}
      <header className="w-full border-b border-white/10">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF2485] rounded-lg"
            aria-label="Return to Apps Bazaar homepage"
          >
            <BrandLogo variant="dark" size="sm" />
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white text-[#0D1438] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.65)] border border-[#F2D5E5]">
          <div className="navy-card-gradient px-6 py-6 sm:px-8 sm:py-7 text-center text-white">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E60067] text-white glow-pink mb-3.5">
              {pendingVerificationUser ? (
                <Mail className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Lock className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
              {pendingVerificationUser
                ? 'Verify Admin Email'
                : 'Apps Bazaar Admin Login'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-white/75 leading-relaxed">
              {pendingVerificationUser
                ? 'Complete one-time email verification to unlock your Firestore Admin Dashboard.'
                : 'Sign in with your authorized administrator email and password.'}
            </p>
          </div>

          <div className="p-5 sm:p-7 space-y-4">
            {pendingVerificationUser ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#FFF9FC] border border-[#F2D7E6] p-4 text-xs sm:text-sm text-[#4F577A] space-y-1.5">
                  <p className="font-bold text-[#0D1438]">
                    Signed in as {pendingVerificationUser.email}
                  </p>
                  <p className="leading-relaxed">
                    For security, Firestore rules require this admin email to be
                    verified once before accessing customer orders and settings.
                  </p>
                </div>

                {verifySentMsg && (
                  <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{verifySentMsg}</span>
                  </div>
                )}

                {verifyErrorMsg && (
                  <div className="flex items-start gap-2 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#B91C1C]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{verifyErrorMsg}</span>
                  </div>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleSendVerificationEmail}
                    disabled={sendingVerify}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-5 py-3 text-sm font-bold text-white glow-pink disabled:opacity-70 cursor-pointer"
                  >
                    {sendingVerify ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Link...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4" />
                        <span>Send Verification Email</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleRecheck}
                    disabled={rechecking}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0D1438] hover:bg-[#192352] px-5 py-3 text-sm font-bold text-white disabled:opacity-70 cursor-pointer"
                  >
                    {rechecking ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Checking Verification...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        <span>I Have Verified — Continue</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#E5CEDC] bg-white hover:border-[#E60067] px-5 py-2.5 text-xs font-bold text-[#0D1438] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEmailPasswordLogin} className="space-y-4">
                {activeError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs sm:text-sm text-[#B91C1C]"
                  >
                    <AlertCircle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{activeError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-bold text-[#0D1438] mb-1.5"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D85A8]"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-email"
                      type="email"
                      required
                      autoComplete="username"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="Enter admin email"
                      className="w-full rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] pl-10 pr-3.5 py-3 text-sm text-[#0D1438] placeholder:text-[#9AA1BE] focus:border-[#E60067] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E60067]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-bold text-[#0D1438] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D85A8]"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="Enter admin password"
                      className="w-full rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] pl-10 pr-11 py-3 text-sm text-[#0D1438] placeholder:text-[#9AA1BE] focus:border-[#E60067] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E60067]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7D85A8] hover:text-[#0D1438] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full pink-cta-gradient px-6 py-3.5 text-sm sm:text-base font-bold text-white glow-pink transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60067]"
                >
                  {signingIn ? (
                    <>
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <span>Login to Admin Panel</span>
                  )}
                </button>

                <div className="rounded-2xl bg-[#FFF9FC] border border-[#F2D7E6] p-3.5 text-xs text-[#4F577A] flex items-start gap-2.5">
                  <ShieldCheck
                    className="w-4 h-4 text-[#E60067] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">
                    Restricted Admin Portal. Only the authorized administrator
                    email and password can access this dashboard.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
