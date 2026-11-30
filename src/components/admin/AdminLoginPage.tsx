import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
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
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../../firebase-applet-config.json';
import { BrandLogo } from '../BrandLogo';
import { auth } from '../../firebase';
import { AUTHORIZED_ADMIN_EMAIL } from '../../services/orderService';

interface AdminLoginPageProps {
  pendingVerificationUser: User | null;
  sessionNotice?: string | null;
  onRecheckAuth: () => Promise<void>;
  onBackHome: () => void;
}

const FIREBASE_AUTH_PROVIDERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`;
const FIREBASE_AUTH_USERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/users`;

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
  const [showSetupHint, setShowSetupHint] = useState(false);

  const [sendingReset, setSendingReset] = useState(false);
  const [resetSentMsg, setResetSentMsg] = useState<string | null>(null);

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
      setShowSetupHint(false);
      return;
    }

    // Strictly reject any email other than the single authorized admin email
    if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL) {
      setErrorMsg('Invalid email or password.');
      setShowSetupHint(false);
      return;
    }

    setSigningIn(true);
    setErrorMsg(null);
    setResetSentMsg(null);
    setShowSetupHint(false);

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

      if (
        code === 'auth/operation-not-allowed' ||
        code === 'auth/configuration-not-found'
      ) {
        setErrorMsg(
          'Firebase Console-এ এখনো Email/Password লগইন চালু করা হয়নি। নিচের লিংকে গিয়ে Email/Password চালু করুন এবং অ্যাকাউন্ট তৈরি করুন।'
        );
        setShowSetupHint(true);
      } else if (code === 'auth/user-disabled') {
        setErrorMsg(
          'This account is disabled. Please check your account status.'
        );
        setShowSetupHint(true);
      } else if (code === 'auth/too-many-requests') {
        setErrorMsg(
          'Too many failed login attempts. Please wait a few minutes and try again.'
        );
      } else if (code === 'auth/network-request-failed') {
        setErrorMsg('Network error. Please check your internet connection.');
      } else {
        setErrorMsg('Invalid email or password.');
        setShowSetupHint(true);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    if (sendingReset) return;
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL) {
      setErrorMsg(
        'Enter your authorized email first to request a password reset link.'
      );
      return;
    }
    setSendingReset(true);
    setErrorMsg(null);
    setResetSentMsg(null);
    try {
      await sendPasswordResetEmail(auth, AUTHORIZED_ADMIN_EMAIL);
      setResetSentMsg(
        `If ${AUTHORIZED_ADMIN_EMAIL} is registered in Firebase Authentication, a password reset link has been sent to its inbox.`
      );
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (
        code === 'auth/operation-not-allowed' ||
        code === 'auth/configuration-not-found'
      ) {
        setErrorMsg(
          'Email/Password sign-in is not enabled in Firebase Console yet.'
        );
        setShowSetupHint(true);
      } else if (code === 'auth/too-many-requests') {
        setErrorMsg('Too many reset requests. Please try again in a few minutes.');
      } else {
        setErrorMsg('Could not send password reset email. Please check Firebase Console setup.');
        setShowSetupHint(true);
      }
    } finally {
      setSendingReset(false);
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
              {pendingVerificationUser ? 'Verify Email' : 'Sign In'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-white/75 leading-relaxed">
              {pendingVerificationUser
                ? 'Complete one-time email verification to continue.'
                : 'Enter your email and password to continue.'}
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
                    Please verify your email address once before continuing.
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

                {resetSentMsg && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{resetSentMsg}</span>
                  </div>
                )}

                {showSetupHint && (
                  <div className="rounded-xl bg-[#FFF7FB] border border-[#F2CCE0] p-3.5 text-xs text-[#4A5275] space-y-2">
                    <p className="font-bold text-[#0D1438]">
                      প্রথমবার লগইন হচ্ছে না? নিচের ২টি ধাপ নিশ্চিত করুন:
                    </p>
                    <ol className="list-decimal pl-4 space-y-1 leading-relaxed">
                      <li>
                        Firebase Console-এ{' '}
                        <strong className="text-[#0D1438]">
                          Email/Password
                        </strong>{' '}
                        চালু (Enable) করা আছে।
                      </li>
                      <li>
                        <strong className="text-[#0D1438]">Users</strong> ট্যাবে
                        আপনার ইমেইল ও পাসওয়ার্ড দিয়ে অ্যাকাউন্টটি Add করা আছে।
                      </li>
                    </ol>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={FIREBASE_AUTH_PROVIDERS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0D1438] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#192352]"
                      >
                        <span>1. Enable Email/Password</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={FIREBASE_AUTH_USERS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E60067] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#E60067] hover:bg-[#FFF0F6]"
                      >
                        <span>2. Add User</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-bold text-[#0D1438] mb-1.5"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D85A8]"
                      aria-hidden="true"
                    />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="username"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="Enter email"
                      className="w-full rounded-xl border border-[#E5CEDC] bg-[#FFFBFD] pl-10 pr-3.5 py-3 text-sm text-[#0D1438] placeholder:text-[#9AA1BE] focus:border-[#E60067] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E60067]/15"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-bold text-[#0D1438]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handlePasswordReset}
                      disabled={sendingReset}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E60067] hover:underline disabled:opacity-60 cursor-pointer"
                    >
                      <KeyRound className="w-3 h-3" aria-hidden="true" />
                      <span>
                        {sendingReset ? 'Sending...' : 'Reset Password'}
                      </span>
                    </button>
                  </div>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7D85A8]"
                      aria-hidden="true"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="Enter password"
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
                    <span>Sign In</span>
                  )}
                </button>

                <div className="rounded-2xl bg-[#FFF9FC] border border-[#F2D7E6] p-3.5 text-xs text-[#4F577A] flex items-start gap-2.5">
                  <ShieldCheck
                    className="w-4 h-4 text-[#E60067] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">
                    Authorized account access only.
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
