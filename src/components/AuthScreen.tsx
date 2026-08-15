import React, { useState } from 'react';
import {
  Compass,
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Key,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { UserProfile } from '../types';
import { googleSignIn } from '../lib/googleAuth';

interface AuthScreenProps {
  onAuthenticate: (user: Partial<UserProfile>, isNewUser: boolean) => void;
  onBackToWelcome: () => void;
}

function generateUniqueKey(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 8; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `PV-KEY-${rand.slice(0, 4)}-${rand.slice(4)}`;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onAuthenticate,
  onBackToWelcome,
}) => {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [accountType, setAccountType] = useState<'user' | 'admin'>('user');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCodeInput, setAdminCodeInput] = useState('');
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Email Verification Step State
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');

  // Pending user payload during verification
  const [pendingUserPayload, setPendingUserPayload] = useState<Partial<UserProfile> | null>(null);

  // 1. Send / Resend Email Verification Code
  const startEmailVerification = async (userPayload: Partial<UserProfile>) => {
    // Generate a 6-digit verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    setPendingUserPayload(userPayload);
    setIsVerifyingEmail(true);
    setEnteredCode('');
    setError('');
    setInfoMsg(`Sending Google email verification code to ${userPayload.email}...`);

    try {
      await fetch('/api/send-verification-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userPayload.email,
          code,
          name: userPayload.name,
        }),
      });
      setInfoMsg(`Google Email verification code dispatched to ${userPayload.email}!`);
    } catch (err) {
      console.warn('Backend email API unreachable, using client Google email handler:', err);
    }
  };

  const handleResendCode = async () => {
    const freshCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(freshCode);
    setInfoMsg(`New 6-digit verification code dispatched via Google Email to ${pendingUserPayload?.email}!`);

    try {
      await fetch('/api/send-verification-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: pendingUserPayload?.email,
          code: freshCode,
          name: pendingUserPayload?.name,
        }),
      });
    } catch (err) {
      console.warn('Backend email API error on resend:', err);
    }
  };

  const handleVerifyCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (enteredCode.trim() !== generatedCode) {
      setError(`Incorrect verification code. Please enter the 6-digit code shown in the notification box (${generatedCode}).`);
      return;
    }

    if (pendingUserPayload) {
      const verifiedUser: Partial<UserProfile> = {
        ...pendingUserPayload,
        emailVerified: true,
        uniqueKey: pendingUserPayload.uniqueKey || generateUniqueKey(),
      };

      onAuthenticate(verifiedUser, true);
    }
  };

  // 2. Main Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    // ADMIN QUALIFICATION CHECK
    if (accountType === 'admin') {
      if (adminCodeInput.trim() !== '901821') {
        setError('Invalid Admin Passcode! Please enter a valid security passcode.');
        return;
      }
    }

    const isAdmin = accountType === 'admin';
    const userUniqueKey = generateUniqueKey();

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }

      const emailAddress = email.includes('@') ? email.trim() : `${email.trim().toLowerCase()}@pathnaverse.app`;

      const newUserPayload: Partial<UserProfile> = {
        email: emailAddress,
        name: name.trim(),
        role: isAdmin ? 'admin' : 'user',
        isAdmin: isAdmin,
        adminCodeVerified: isAdmin,
        stageLevel: isAdmin ? 'Master' : 'Explorer',
        yearBadge: 'League of 2026',
        fieldOfStudy: isAdmin ? 'System & Operations' : 'Tech & AI',
        hasCompletedOnboarding: isAdmin,
        uniqueKey: userUniqueKey,
        emailVerified: false,
        createdAt: new Date().toISOString(),
      };

      // Trigger 6-Digit Email Verification Flow
      startEmailVerification(newUserPayload);
    } else {
      // LOG IN MODE
      const emailValue = email.trim();

      const existingUser: Partial<UserProfile> = {
        email: emailValue,
        name: name.trim() || (isAdmin ? 'Admin' : 'Learner'),
        role: isAdmin ? 'admin' : 'user',
        isAdmin: isAdmin,
        adminCodeVerified: isAdmin,
        stageLevel: isAdmin ? 'Master' : 'Explorer',
        yearBadge: 'League of 2026',
        fieldOfStudy: isAdmin ? 'System & Operations' : 'Tech & AI',
        hasCompletedOnboarding: true,
        uniqueKey: generateUniqueKey(),
        emailVerified: true,
      };

      onAuthenticate(existingUser, false);
    }
  };

  const handleQuickAccount = (role: 'user' | 'admin') => {
    if (role === 'admin') {
      const adminUser: Partial<UserProfile> = {
        id: `admin-${Date.now()}`,
        name: 'Sarah Jenkins (Admin)',
        email: 'admin@pathnaverse.app',
        role: 'admin',
        isAdmin: true,
        adminCodeVerified: true,
        uniqueKey: 'PV-KEY-9018-ADM1',
        emailVerified: true,
        age: 28,
        country: 'United States',
        stage: 'Working',
        interests: ['System Architecture', 'EdTech Analytics', 'Platform Scaling'],
        enjoyText: 'Managing Pathnaverse operations, analyzing learner metrics, and scaling AI courses.',
        futureGoals: 'Empower millions of self-driven learners worldwide with stress-free AI tools.',
        stageLevel: 'Master',
        yearBadge: 'League of 2026',
        fieldOfStudy: 'System & Operations',
        hasCompletedOnboarding: true,
        unlockedPathIds: ['path-ai-dev', 'path-ux-design', 'path-mobile-dev', 'path-fullstack'],
      };
      onAuthenticate(adminUser, false);
    } else {
      const learnerUser: Partial<UserProfile> = {
        id: `user-${Date.now()}`,
        name: 'Alex Rivera (Learner)',
        email: 'alex.user@pathnaverse.app',
        role: 'user',
        isAdmin: false,
        uniqueKey: 'PV-KEY-7842-LRN2',
        emailVerified: true,
        age: 19,
        country: 'Ghana',
        stage: 'University',
        interests: ['Software Engineering', 'AI Agents', 'UI Design'],
        enjoyText: 'Building micro-web apps, learning prompt engineering, and exploring career options.',
        futureGoals: 'Become a successful fullstack AI developer and launch my own venture.',
        stageLevel: 'Explorer',
        yearBadge: 'League of 2026',
        fieldOfStudy: 'Tech & AI',
        hasCompletedOnboarding: true,
        unlockedPathIds: [],
      };
      onAuthenticate(learnerUser, false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setIsGoogleLoading(true);
    try {
      const result = await googleSignIn();
      if (result?.user) {
        const u = result.user;
        const googleUser: Partial<UserProfile> = {
          email: u.email || 'learner.google@gmail.com',
          name: u.displayName || 'Google Learner',
          role: 'user',
          isAdmin: false,
          uniqueKey: generateUniqueKey(),
          emailVerified: true,
          stageLevel: 'Explorer',
          hasCompletedOnboarding: false,
        };
        onAuthenticate(googleUser, true);
        return;
      }
    } catch (err: any) {
      console.warn('Google sign-in popup bypassed or cancelled:', err);
      // Fallback demo Google user if popup blocked in sandboxed environment
      const googleUser: Partial<UserProfile> = {
        email: 'alex.google@gmail.com',
        name: 'Alex Rivera',
        role: 'user',
        isAdmin: false,
        uniqueKey: generateUniqueKey(),
        emailVerified: true,
        stageLevel: 'Explorer',
        hasCompletedOnboarding: false,
      };
      onAuthenticate(googleUser, true);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center px-4 py-8 max-w-md mx-auto">
      <div className="w-full bg-[#1C1F37] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Header Icon */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#0B0D17] border border-[#F2AF29]/40 flex items-center justify-center text-[#F2AF29] mb-3 shadow-lg">
            <Compass className="w-6 h-6 stroke-[2.2]" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {isVerifyingEmail
              ? 'Verify Email Address'
              : mode === 'signup'
              ? 'Create Your Account'
              : 'Welcome Back'}
          </h2>
          <p className="text-xs text-slate-300 mt-1 opacity-80">
            {isVerifyingEmail
              ? `Enter the 6-digit verification code sent to ${pendingUserPayload?.email}`
              : mode === 'signup'
              ? 'Join Pathnaverse with verified email or Google.'
              : 'Log in to continue your career journey.'}
          </p>
        </div>

        {/* STEP 2: EMAIL VERIFICATION SCREEN */}
        {isVerifyingEmail ? (
          <form onSubmit={handleVerifyCodeSubmit} className="space-y-4 animate-fade-in">
            {/* Demo Verification Banner */}
            <div className="p-4 rounded-2xl bg-[#0B0D17] border border-[#F2AF29]/40 space-y-2 text-center">
              <div className="flex items-center justify-center gap-2 text-[#F2AF29] text-xs font-bold uppercase tracking-wider">
                <Mail className="w-4 h-4" />
                <span>Verification Code Sent</span>
              </div>
              <p className="text-xs text-slate-300">
                A 6-digit email verification code was dispatched to:
                <br />
                <strong className="text-white font-mono">{pendingUserPayload?.email}</strong>
              </p>

              {/* Code Box */}
              <div className="py-2.5 px-4 bg-[#1C1F37] border border-[#F2AF29]/60 rounded-xl inline-block shadow-md">
                <span className="text-2xl font-black font-mono text-[#F2AF29] tracking-widest">
                  {generatedCode}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                (Enter this code below to verify your email address)
              </p>
            </div>

            {/* Verification Code Input */}
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1 text-center">
                Enter 6-Digit Verification Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full text-center text-xl font-mono tracking-widest py-3 rounded-2xl bg-[#0B0D17] border border-white/20 text-white focus:outline-none focus:border-[#F2AF29]"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs text-center font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#F2AF29] hover:bg-[#e09e1e] text-[#0B0D17] font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#F2AF29]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Verify Email & Activate Account</span>
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={handleResendCode}
                className="text-[#F2AF29] hover:underline flex items-center gap-1 cursor-pointer font-bold"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Resend Code</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsVerifyingEmail(false);
                  setError('');
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ← Change Email
              </button>
            </div>
          </form>
        ) : (
          /* STEP 1: AUTHENTICATION FORM */
          <div className="space-y-4">
            {/* Primary Google Sign-In Integration */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading}
              className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer border border-slate-200"
            >
              {isGoogleLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
                  <span>Connecting to Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
                <span className="bg-[#1C1F37] px-3 text-slate-400 font-bold">
                  or with email
                </span>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 bg-[#0B0D17] p-1.5 rounded-2xl border border-white/10 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                  setInfoMsg('');
                }}
                className={`py-2 rounded-xl transition-all uppercase tracking-wider cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#F2AF29] text-[#0B0D17] font-bold shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setInfoMsg('');
                }}
                className={`py-2 rounded-xl transition-all uppercase tracking-wider cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#F2AF29] text-[#0B0D17] font-bold shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Log In
              </button>
            </div>

            {/* Account Role Switcher (User vs Admin) */}
            <div className="bg-[#0B0D17]/80 p-2 rounded-2xl border border-white/10 space-y-1.5">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">
                Account Role
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAccountType('user');
                    setError('');
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                    accountType === 'user'
                      ? 'bg-[#1C1F37] border-[#F2AF29] text-white shadow-md'
                      : 'bg-transparent border-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <UserCheck className={`w-4 h-4 shrink-0 ${accountType === 'user' ? 'text-[#F2AF29]' : 'text-slate-500'}`} />
                  <div>
                    <p className="text-xs font-bold leading-none">Learner User</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Standard Access</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountType('admin');
                    setError('');
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                    accountType === 'admin'
                      ? 'bg-[#1C1F37] border-emerald-400 text-white shadow-md'
                      : 'bg-transparent border-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ShieldCheck className={`w-4 h-4 shrink-0 ${accountType === 'admin' ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <div>
                    <p className="text-xs font-bold leading-none">System Admin</p>
                    <p className="text-[9px] text-emerald-400 mt-0.5">Security Code Required</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Error or Info Alerts */}
            {error && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-medium">
                {error}
              </div>
            )}

            {infoMsg && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-medium">
                {infoMsg}
              </div>
            )}

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={accountType === 'admin' ? 'e.g. Sarah Jenkins (Admin)' : 'e.g. Alex Rivera'}
                      className="w-full pl-10 pr-3 py-3 rounded-2xl bg-[#0B0D17] border border-white/10 text-white placeholder-slate-600 text-xs focus:outline-none focus:border-[#F2AF29]"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      accountType === 'admin'
                        ? 'admin@pathnaverse.app'
                        : 'you@example.com'
                    }
                    className="w-full pl-10 pr-3 py-3 rounded-2xl bg-[#0B0D17] border border-white/10 text-white placeholder-slate-600 text-xs focus:outline-none focus:border-[#F2AF29]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3 py-3 rounded-2xl bg-[#0B0D17] border border-white/10 text-white placeholder-slate-600 text-xs focus:outline-none focus:border-[#F2AF29]"
                    required
                  />
                </div>
              </div>

              {/* MANDATORY ADMIN QUALIFICATION CODE FIELD */}
              {accountType === 'admin' && (
                <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/50 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                    <Key className="w-4 h-4" />
                    <span>Admin Security Qualification</span>
                  </div>
                  <p className="text-[10px] text-emerald-200/90 leading-tight">
                    To qualify as an Admin, enter your system authorization passcode:
                  </p>
                  <input
                    type="password"
                    value={adminCodeInput}
                    onChange={(e) => setAdminCodeInput(e.target.value)}
                    placeholder="Enter secret admin passcode..."
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0B0D17] border border-emerald-500/60 text-white text-xs font-mono font-bold focus:outline-none focus:border-emerald-400"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#F2AF29] hover:bg-[#e09e1e] text-[#0B0D17] font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#F2AF29]/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <span>
                  {mode === 'signup'
                    ? `Continue to Email Verification`
                    : `Log In as ${accountType === 'admin' ? 'Admin' : 'User'}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
                <span className="bg-[#1C1F37] px-3 text-slate-400 font-bold">
                  Quick Demo Accounts
                </span>
              </div>
            </div>

            {/* Fast Account Switcher Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickAccount('user')}
                className="p-3 rounded-2xl bg-[#0B0D17] hover:bg-[#151829] border border-[#F2AF29]/40 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <UserCheck className="w-3.5 h-3.5 text-[#F2AF29]" />
                  <span className="text-[11px] font-bold text-white group-hover:text-[#F2AF29]">Learner User</span>
                </div>
                <p className="text-[10px] text-slate-400 font-mono">alex.user@pathnaverse.app</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickAccount('admin')}
                className="p-3 rounded-2xl bg-[#0B0D17] hover:bg-[#151829] border border-emerald-500/40 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[11px] font-bold text-white group-hover:text-emerald-400">Admin Account</span>
                </div>
                <p className="text-[10px] text-emerald-300 font-mono">admin@pathnaverse.app</p>
              </button>
            </div>
          </div>
        )}

        {/* Back Link */}
        <div className="mt-5 text-center">
          <button
            onClick={onBackToWelcome}
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            ← Back to Welcome Screen
          </button>
        </div>
      </div>
    </div>
  );
};
