/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNavigation } from '../../context/NavigationContext.tsx';
import { Lock, ArrowRight, ShieldAlert } from 'lucide-react';
import { Logo } from '../Logo.tsx';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading, enterGuestMode } = useAuth();
  const { navigate, currentPath } = useNavigation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Store intended path for post-login redirect
      sessionStorage.setItem('bankora_redirect_after_login', currentPath);
    }
  }, [isLoading, isAuthenticated, currentPath]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-blue-200 dark:border-blue-900 border-t-[#1D4ED8] dark:border-t-blue-400 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Verifying student session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center justify-center mx-auto shadow-2xs">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white">
              Sign In or Explore as Guest
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Log in with your verified account to sync progress, or launch Guest Mode immediately to try Brain Games, Vedic Maths, and practice drills.
            </p>
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              onClick={() => navigate('/login')}
              type="button"
              className="w-full min-h-[42px] py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <span>Go to Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                enterGuestMode();
              }}
              type="button"
              className="w-full min-h-[42px] py-2.5 px-4 rounded-xl border border-teal-600/30 dark:border-teal-500/40 bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100/70 dark:hover:bg-teal-900/50 text-teal-900 dark:text-teal-200 text-xs font-bold cursor-pointer transition-colors"
            >
              Continue as Guest
            </button>
            <button
              onClick={() => navigate('/')}
              type="button"
              className="w-full min-h-[42px] py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              Back to Public Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
