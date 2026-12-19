/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { Logo } from '../components/Logo.tsx';
import { ThemeToggle } from '../components/common/ThemeToggle.tsx';
import { Mail, KeyRound, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { validateStrongPassword } from '../utils/passwordPolicy.ts';

export const ForgotPasswordPage: React.FC = () => {
  const { navigate } = useNavigation();
  const { requestPasswordReset, resetPasswordWithToken, authProviderInfo } = useAuth();

  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsSubmitting(true);

    try {
      const res = await requestPasswordReset(email);
      setStatusMessage({ type: 'success', text: res.message });
      setStep('reset');
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to initiate password reset. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (newPassword !== confirmPassword) {
      setStatusMessage({ type: 'error', text: 'Passwords do not match. Please verify.' });
      return;
    }

    const pwdCheck = validateStrongPassword(newPassword);
    if (!pwdCheck.isValid) {
      setStatusMessage({
        type: 'error',
        text: `Password must include: ${pwdCheck.errors.join(', ')}.`,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await resetPasswordWithToken(email, token, newPassword);
      if (res.success) {
        setStatusMessage({
          type: 'success',
          text: 'Password updated successfully! You can now log in with your new password.',
        });
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Failed to reset password.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'An unexpected error occurred during password update.' });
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
            onClick={() => navigate('/login')}
            type="button"
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0c1a30] dark:hover:text-white flex items-center gap-1.5 py-2 px-3 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/90 dark:border-slate-800 shadow-xl max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
              Reset Your Password
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {step === 'request'
                ? 'Enter your registered email address to receive password recovery instructions.'
                : 'Enter your verification token and your new password.'}
            </p>
          </div>

          {/* Provider Notice */}
          <div className="bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <strong>Provider Status:</strong> Running secure local recovery. {authProviderInfo.setupInstructions}
            </div>
          </div>

          {statusMessage && (
            <div
              className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{statusMessage.text}</span>
            </div>
          )}

          {step === 'request' ? (
            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="aspirant@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 min-h-[46px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Generating Recovery Token...</span>
                ) : (
                  <>
                    <span>Send Password Recovery Token</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Verification Code / Token
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Enter 6-digit code from alert above"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono focus:outline-hidden focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  New Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#1D4ED8]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#1D4ED8]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 min-h-[46px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? <span>Updating Password...</span> : <span>Update Password</span>}
              </button>

              <button
                type="button"
                onClick={() => setStep('request')}
                className="w-full py-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                Request a different token
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            <span>Remember your credentials? </span>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-[#1D4ED8] dark:text-blue-400 font-bold hover:underline cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-[11px] text-slate-400 dark:text-slate-500">
        Bankora AI &bull; Account security &amp; recovery
      </footer>
    </div>
  );
};
