/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNavigation } from '../../context/NavigationContext.tsx';
import { ShieldAlert, ArrowLeft, LogIn, Lock } from 'lucide-react';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

export const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
  const { user, isAuthenticated, isGuest, isAdmin, isLoading } = useAuth();
  const { navigate } = useNavigation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0c1a30] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-blue-400 border-t-white rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-300 font-medium">Verifying administrator credentials...</p>
        </div>
      </div>
    );
  }

  // Not logged in or running in Guest Mode
  if (!isAuthenticated || !user || isGuest) {
    return (
      <div className="min-h-screen bg-[#0c1a30] flex items-center justify-center p-4 text-white">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl backdrop-blur-md">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-widest text-blue-400 uppercase bg-blue-950/60 px-3 py-1 rounded-full border border-blue-800/40">
              Admin Portal
            </span>
            <h2 className="text-xl font-extrabold text-white">
              Administrator Login Required
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              The Question Bank & Admin Management Console is restricted to authorized faculty and administrators. Please log in with your administrative credentials.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              onClick={() => navigate('/login')}
              type="button"
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Admin Account</span>
            </button>
            <button
              onClick={() => navigate('/')}
              type="button"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Logged in, but is standard student (not admin)
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-rose-100 dark:border-rose-900/60 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto shadow-2xs">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-wider text-rose-700 dark:text-rose-300 uppercase bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
              Access Forbidden (403)
            </span>
            <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white">
              Administrator Privileges Required
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your account (<strong className="text-slate-700 dark:text-slate-200 font-mono">{user.email}</strong>) is registered as a student account. Only verified Bankora AI administrators can access question editing, import/export, and audit logs.
            </p>
          </div>

          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800 text-left text-xs text-amber-800 dark:text-amber-200 space-y-1">
            <div className="font-semibold text-amber-900 dark:text-amber-100">Need admin access?</div>
            <div className="text-[11px] text-amber-700 dark:text-amber-300">
              Initial authorized root administrators: <code className="font-mono text-amber-900 dark:text-amber-100 font-bold">jpranjali1904@gmail.com</code> or <code className="font-mono text-amber-900 dark:text-amber-100 font-bold">admin@bankora.ai</code>.
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              onClick={() => navigate('/dashboard')}
              type="button"
              className="w-full min-h-[42px] py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Student Dashboard</span>
            </button>
            <button
              onClick={() => navigate('/login')}
              type="button"
              className="w-full min-h-[42px] py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer transition-colors"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
