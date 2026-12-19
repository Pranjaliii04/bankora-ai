/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { Logo } from '../components/Logo.tsx';
import { ThemeToggle } from '../components/common/ThemeToggle.tsx';
import {
  normalizeAndValidateIndianPhone,
  validateGenuineEmail,
  validateStrongPassword,
} from '../utils/passwordPolicy.ts';
import {
  User,
  Mail,
  Phone,
  Lock,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { navigate } = useNavigation();
  const {
    register,
    sendRegistrationOtp,
    verifyRegistrationOtp,
    enterGuestMode,
    isAuthenticated,
    isGuest,
  } = useAuth();

  const [channel, setChannel] = useState<'email' | 'phone'>('email');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Server-reported OTP provider availability (never uses fake preview OTPs)
  const [otpStatus, setOtpStatus] = useState<{
    loaded: boolean;
    emailOtpEnabled: boolean;
    phoneOtpEnabled: boolean;
  }>({ loaded: false, emailOtpEnabled: false, phoneOtpEnabled: false });

  // OTP Step State
  const [otpChallengeId, setOtpChallengeId] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpVerifiedProof, setOtpVerifiedProof] = useState<string | null>(null);
  const [verifiedContact, setVerifiedContact] = useState<string | null>(null);
  const [otpDeliveryInfo, setOtpDeliveryInfo] = useState<{
    maskedTarget?: string;
    deliveryNote?: string;
  } | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(0);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const otpRequiredForActiveChannel =
    channel === 'email' ? otpStatus.emailOtpEnabled : otpStatus.phoneOtpEnabled;

  // Check whether real email/SMS OTP providers are configured on the server
  useEffect(() => {
    let active = true;
    fetch('/api/auth/otp-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) {
          if (active) {
            setOtpStatus({ loaded: true, emailOtpEnabled: false, phoneOtpEnabled: false });
          }
          return;
        }
        setOtpStatus({
          loaded: true,
          emailOtpEnabled: Boolean(data.emailOtpEnabled),
          phoneOtpEnabled: Boolean(data.phoneOtpEnabled),
        });
      })
      .catch(() => {
        if (active) {
          setOtpStatus({ loaded: true, emailOtpEnabled: false, phoneOtpEnabled: false });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Redirect full authenticated users (guests may stay to create a permanent account)
  useEffect(() => {
    if (isAuthenticated && !isGuest) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, isGuest, navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setTimeout(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [resendCooldown]);

  const pwdValidation = validateStrongPassword(password);

  // Reset OTP state if user changes channel or edits contact
  const resetOtpState = () => {
    setOtpChallengeId(null);
    setOtpCode('');
    setOtpVerifiedProof(null);
    setVerifiedContact(null);
    setOtpDeliveryInfo(null);
  };

  const handleSendOtp = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!name.trim()) {
      setErrorMessage('Please enter your full name first.');
      return;
    }

    if (channel === 'email') {
      const emailCheck = validateGenuineEmail(contact);
      if (!emailCheck.isValid) {
        setErrorMessage(emailCheck.error || 'Enter a genuine Gmail or personal email ID.');
        return;
      }
    } else {
      const phoneCheck = normalizeAndValidateIndianPhone(contact);
      if (!phoneCheck.isValid) {
        setErrorMessage(phoneCheck.error || 'Enter a valid 10-digit Indian mobile number.');
        return;
      }
    }

    if (!pwdValidation.isValid) {
      setErrorMessage(`Strong password required: include ${pwdValidation.errors.join(', ')}.`);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await sendRegistrationOtp({
        channel,
        contact,
        name: name.trim(),
        password,
      });

      if (!res.success || !res.challengeId) {
        setErrorMessage(res.error || 'Could not send verification OTP.');
        return;
      }

      setOtpChallengeId(res.challengeId);
      setOtpVerifiedProof(null);
      setVerifiedContact(null);
      setOtpDeliveryInfo({
        maskedTarget: res.maskedTarget,
        deliveryNote: res.deliveryNote,
      });
      setResendCooldown(25);
      setSuccessMessage(`A 6-digit OTP has been sent to ${res.maskedTarget}. Please check your inbox.`);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpChallengeId) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    if (otpCode.trim().length !== 6) {
      setErrorMessage('Enter the 6-digit OTP code.');
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const res = await verifyRegistrationOtp(otpChallengeId, otpCode.trim());
      if (!res.success || !res.verificationProof) {
        setErrorMessage(res.error || 'Invalid OTP. Please check and retry.');
        return;
      }

      setOtpVerifiedProof(res.verificationProof);
      setVerifiedContact(res.identifier || contact);
      setSuccessMessage(
        `${channel === 'email' ? 'Email' : 'Mobile number'} verified! Click "Complete Registration" to activate your account.`
      );
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!agreeTerms) {
      setErrorMessage('Please accept the Terms & Honor Code to proceed.');
      return;
    }

    if (!name.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (channel === 'email') {
      const emailCheck = validateGenuineEmail(contact);
      if (!emailCheck.isValid) {
        setErrorMessage(emailCheck.error || 'Enter a genuine Gmail or personal email ID.');
        return;
      }
    } else {
      const phoneCheck = normalizeAndValidateIndianPhone(contact);
      if (!phoneCheck.isValid) {
        setErrorMessage(phoneCheck.error || 'Enter a valid 10-digit Indian mobile number.');
        return;
      }
    }

    if (!pwdValidation.isValid) {
      setErrorMessage(`Strong password required: include ${pwdValidation.errors.join(', ')}.`);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    if (otpRequiredForActiveChannel && (!otpVerifiedProof || !verifiedContact)) {
      setErrorMessage('Please verify your Email or Mobile Number using the 6-digit OTP first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const finalContact = otpRequiredForActiveChannel && verifiedContact ? verifiedContact : contact;
      const result = await register(name, finalContact, password, {
        channel,
        verificationProof: otpRequiredForActiveChannel ? otpVerifiedProof || undefined : undefined,
      });
      if (result.success) {
        setSuccessMessage('Account created! Opening your dashboard...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 700);
      } else {
        setErrorMessage(result.error || 'Failed to create account.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred during account creation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex flex-col justify-between selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-900 dark:selection:text-blue-100 transition-colors">
      <header className="p-4 sm:p-6 max-w-7xl mx-auto w-full flex items-center justify-between gap-3">
        <div onClick={() => navigate('/')} className="cursor-pointer">
          <Logo showTagline={true} />
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle variant="compact" />
          <button
            onClick={() => navigate('/')}
            type="button"
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0c1a30] dark:hover:text-white flex items-center gap-1.5 py-2 px-3 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-9 border border-slate-200/90 dark:border-slate-800 shadow-xl max-w-lg w-full space-y-5">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
              {otpStatus.emailOtpEnabled ? 'Create Verified Account' : 'Create Your Account'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {otpStatus.emailOtpEnabled
                ? 'Verify with a genuine email OTP sent via Resend and a strong password.'
                : 'Sign up with your genuine email ID and a strong password to track mocks and streaks.'}
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{successMessage}</span>
            </div>
          )}

          {/* Channel Selector (only shown when SMS OTP is configured alongside Email) */}
          {otpStatus.phoneOtpEnabled && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setChannel('email');
                  setContact('');
                  resetOtpState();
                }}
                className={`py-2 px-3 min-h-[40px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  channel === 'email'
                    ? 'bg-white dark:bg-slate-900 text-[#0c1a30] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0c1a30] dark:hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
                <span>Gmail / Email OTP</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setChannel('phone');
                  setContact('');
                  resetOtpState();
                }}
                className={`py-2 px-3 min-h-[40px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  channel === 'phone'
                    ? 'bg-white dark:bg-slate-900 text-[#0c1a30] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0c1a30] dark:hover:text-white'
                }`}
              >
                <Phone className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Mobile Number OTP</span>
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                />
              </div>
            </div>

            {/* Email or Mobile Number */}
            <div className="space-y-1.5">
              <label htmlFor="reg-contact" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                {channel === 'email' ? 'Genuine Gmail / Email ID' : '10-Digit Mobile Number (+91)'}
              </label>
              <div className="relative">
                {channel === 'email' ? (
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                ) : (
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                )}
                <input
                  id="reg-contact"
                  type={channel === 'email' ? 'email' : 'tel'}
                  autoComplete={channel === 'email' ? 'email' : 'tel'}
                  required
                  placeholder={channel === 'email' ? 'yourname@gmail.com' : '9876543210'}
                  value={contact}
                  onChange={(e) => {
                    setContact(e.target.value);
                    if (otpChallengeId || otpVerifiedProof) {
                      resetOtpState();
                    }
                  }}
                  className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Strong Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  placeholder="e.g. Bankora@2026"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Live Strong Password Checklist */}
              <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                {[
                  { ok: pwdValidation.checks.minLength, label: '8+ characters' },
                  { ok: pwdValidation.checks.hasUppercase, label: 'Uppercase (A-Z)' },
                  { ok: pwdValidation.checks.hasLowercase, label: 'Lowercase (a-z)' },
                  { ok: pwdValidation.checks.hasNumber, label: 'Number (0-9)' },
                  { ok: pwdValidation.checks.hasSymbol, label: 'Symbol (!@#$%...)' },
                ].map((rule) => (
                  <div
                    key={rule.label}
                    className={`flex items-center gap-1.5 ${
                      rule.ok ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{rule.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-confirm-password" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  placeholder="Re-enter your strong password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                />
              </div>
            </div>

            {/* Real OTP Verification Box — rendered ONLY when live email/SMS provider is configured */}
            {otpRequiredForActiveChannel && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0c1a30] dark:text-white">
                    <ShieldCheck className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                    <span>Verify {channel === 'email' ? 'Email' : 'Mobile'} via OTP</span>
                  </div>
                  {otpVerifiedProof ? (
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isSendingOtp || resendCooldown > 0}
                      onClick={handleSendOtp}
                      className="px-3 py-1.5 min-h-[36px] rounded-lg bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {isSendingOtp
                        ? 'Sending...'
                        : resendCooldown > 0
                        ? `Resend (${resendCooldown}s)`
                        : otpChallengeId
                        ? 'Resend OTP'
                        : 'Send Verification OTP'}
                    </button>
                  )}
                </div>

                {otpDeliveryInfo?.deliveryNote && !otpVerifiedProof && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {otpDeliveryInfo.deliveryNote}
                  </p>
                )}

                {otpChallengeId && !otpVerifiedProof && (
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter 6-digit OTP"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="w-full pl-9 pr-3 py-2 min-h-[42px] text-sm font-mono tracking-widest rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:border-[#1D4ED8]"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isVerifyingOtp || otpCode.length !== 6}
                      onClick={handleVerifyOtp}
                      className="px-4 py-2 min-h-[42px] rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isVerifyingOtp ? 'Checking...' : 'Verify OTP'}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center text-xs text-slate-600 dark:text-slate-300 pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-600"
                />
                <span>I agree to Bankora AI&apos;s Honor Code &amp; Terms</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || (otpRequiredForActiveChannel && !otpVerifiedProof)}
              className="w-full py-3 px-4 min-h-[46px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <span>Creating Account...</span>
              ) : (
                <>
                  <span>{otpRequiredForActiveChannel ? 'Complete Registration' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Guest Mode Alternative + Login Link */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3 text-center text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => {
                enterGuestMode();
                navigate('/games');
              }}
              className="w-full py-2.5 px-4 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#0c1a30] dark:text-white font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>Try Instantly as Guest (No Sign-Up Needed)</span>
            </button>

            <div>
              <span>Already have an account? </span>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-[#1D4ED8] dark:text-blue-400 font-bold hover:underline cursor-pointer"
              >
                Log in here
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-[11px] text-slate-400 dark:text-slate-500">
        Bankora AI &bull; Verified Aspirant Onboarding for IBPS, SBI, RBI &amp; Insurance Exams
      </footer>
    </div>
  );
};
