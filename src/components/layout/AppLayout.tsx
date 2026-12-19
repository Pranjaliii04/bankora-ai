/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigation } from '../../context/NavigationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { Logo } from '../Logo.tsx';
import { PWAInstallButton } from '../pwa/PWAInstallButton.tsx';
import { LanguageSwitcher } from '../common/LanguageSwitcher.tsx';
import { ThemeToggle } from '../common/ThemeToggle.tsx';
import { FeedbackModal } from '../feedback/FeedbackModal.tsx';
import { FREE_MODE } from '../../config/features.ts';
import {
  LayoutDashboard,
  GraduationCap,
  Calculator,
  Brain,
  BookOpen,
  Timer,
  FileText,
  Calendar,
  BarChart3,
  Bot,
  Menu,
  X,
  ChevronRight,
  ExternalLink,
  Sparkles,
  ArrowLeft,
  ChevronDown,
  LogOut,
  User,
  SlidersHorizontal,
  ShieldCheck,
  Zap,
  RotateCcw,
  Newspaper,
  MessageSquarePlus,
  Gamepad2,
} from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
  pageTitle: string;
  pageDescription?: string;
  breadcrumbs?: { label: string; path?: string }[];
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  pageTitle,
  pageDescription,
  breadcrumbs = [],
}) => {
  const { currentPath, navigate } = useNavigation();
  const { user, logout, isAdmin, isGuest } = useAuth();
  const { selectedExams, primaryExam, preferences } = usePreferences();
  const { t } = useLanguage();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

  const navGroups = [
    {
      group: t('sidebar.overview'),
      items: [
        { name: t('sidebar.dashboard'), path: '/dashboard', icon: LayoutDashboard },
        { name: t('sidebar.examSelection'), path: '/exams', icon: GraduationCap },
      ],
    },
    {
      group: t('sidebar.practiceTests'),
      items: [
        { name: t('sidebar.adaptivePractice'), path: '/practice/adaptive', icon: Zap },
        { name: t('sidebar.quant'), path: '/practice/quant', icon: Calculator },
        { name: t('sidebar.reasoning'), path: '/practice/reasoning', icon: Brain },
        { name: t('sidebar.english'), path: '/practice/english', icon: BookOpen },
        { name: t('sidebar.mockTests'), path: '/mock-tests', icon: Timer },
        { name: t('sidebar.previousPapers'), path: '/previous-year-papers', icon: FileText },
        { name: t('sidebar.brainGames'), path: '/games', icon: Gamepad2 },
      ],
    },
    {
      group: t('sidebar.revisionKnowledge'),
      items: [
        { name: t('sidebar.revisionCentre'), path: '/revision', icon: RotateCcw },
        { name: t('sidebar.currentAffairs'), path: '/current-affairs', icon: Newspaper },
      ],
    },
    {
      group: t('sidebar.planningGuidance'),
      items: [
        { name: t('sidebar.studyPlanner'), path: '/study-planner', icon: Calendar },
        { name: t('sidebar.analytics'), path: '/analytics', icon: BarChart3 },
        { name: t('sidebar.readiness'), path: '/exam-readiness', icon: ShieldCheck },
        { name: t('sidebar.aiAssistant'), path: '/ai-assistant', icon: Bot },
      ],
    },
  ];

  const handleLinkClick = (path: string) => {
    setMobileSidebarOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.name || 'Bank Aspirant';
  const displayEmail = user?.email || 'Logged in Student';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col lg:flex-row antialiased transition-colors duration-200">
      {/* Mobile Top Navigation Bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-3 py-2.5 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            type="button"
            className="p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Open navigation sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div onClick={() => navigate('/dashboard')} className="cursor-pointer">
            <Logo symbolOnly={false} />
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle variant="compact" />
          <LanguageSwitcher variant="compact" />
          <PWAInstallButton variant="compact" />
          <button
            onClick={() => navigate('/exams')}
            type="button"
            className="hidden sm:flex text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 items-center gap-1 cursor-pointer"
          >
            <span>{selectedExams[0]?.code}{selectedExams.length > 1 ? ` +${selectedExams.length - 1}` : ''}</span>
          </button>
          <button
            onClick={handleLogout}
            type="button"
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg cursor-pointer"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-slate-800 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <div onClick={() => navigate('/dashboard')} className="cursor-pointer">
            <Logo showTagline={true} />
          </div>
          {FREE_MODE && (
            <div className="mt-2 text-[11px] font-semibold text-teal-700 dark:text-teal-300 leading-tight">
              {t('free.badge')}
            </div>
          )}
        </div>

        {/* Selected Target Exam Widget */}
        <div className="p-3.5 mx-3 my-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700">
          <div className="text-[10px] font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Active Targets</span>
            <span className="text-slate-400 font-mono">{selectedExams.length} Selected</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <div className="text-xs font-bold text-[#0c1a30] dark:text-white truncate">
                {selectedExams.map((e) => e.code).join(', ')}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                {preferences.stage} · {preferences.level}
              </div>
            </div>
            <button
              onClick={() => navigate('/exams')}
              type="button"
              className="text-[10px] font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer shrink-0"
            >
              Edit
            </button>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 px-3 py-1 space-y-4" aria-label="Application Navigation">
          {navGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <div className="px-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {grp.group}
              </div>
              <div className="space-y-0.5">
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPath === item.path;
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleLinkClick(item.path)}
                      type="button"
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                        isActive
                          ? 'bg-[#1D4ED8] text-white shadow-xs font-semibold'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#0c1a30] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Account & Session Profile in Sidebar */}
        <div className="p-3 mx-3 my-2 rounded-2xl bg-[#0c1a30] text-white space-y-2.5 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                <span>{displayName}</span>
                {isAdmin && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/30 text-blue-300 font-bold border border-blue-400/40">
                    Admin
                  </span>
                )}
                {isGuest && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-teal-500/30 text-teal-200 font-bold border border-teal-400/40">
                    Guest
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 truncate font-mono">
                {isGuest ? 'Temporary browser session' : displayEmail}
              </div>
            </div>
          </div>

          {isGuest && (
            <button
              onClick={() => navigate('/register')}
              type="button"
              className="w-full py-1.5 px-2.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Create Verified Account</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => navigate('/admin')}
              type="button"
              className="w-full py-1.5 px-2.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 hover:text-white border border-blue-500/40 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Admin Console</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setFeedbackModalOpen(true)}
            className="w-full py-1.5 px-2.5 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 hover:text-white border border-teal-400/30 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-teal-300" />
            <span>{t('sidebar.giveFeedback')}</span>
          </button>

          <PWAInstallButton variant="dark" />

          <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px]">
            <button
              onClick={() => navigate('/')}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Public Home
            </button>
            <button
              onClick={handleLogout}
              type="button"
              className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>{isGuest ? 'Exit Guest' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer (Slide-Over) */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0c1a30]/55 dark:bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
          />

          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col shadow-2xl z-10 animate-in slide-in-from-left duration-200 border-r border-slate-200 dark:border-slate-800">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <Logo showTagline={true} />
              <button
                onClick={() => setMobileSidebarOpen(false)}
                type="button"
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Session Bar in Mobile */}
            <div className="p-3 mx-3 my-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="min-w-0 pr-2">
                  <div className="font-bold truncate">
                    {displayName} {isGuest ? '(Guest)' : ''}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {isGuest ? 'Temporary browser session' : displayEmail}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-rose-400 hover:text-rose-300 font-semibold text-xs p-1"
                  title={isGuest ? 'Exit Guest Mode' : 'Logout'}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
              {isGuest && (
                <button
                  type="button"
                  onClick={() => handleLinkClick('/register')}
                  className="w-full py-1.5 px-2 rounded-lg bg-[#1D4ED8] hover:bg-blue-600 text-white font-bold text-[11px] text-center cursor-pointer"
                >
                  Create Verified Account
                </button>
              )}
            </div>

            <nav className="flex-1 px-3 py-2 space-y-4 overflow-y-auto">
              {navGroups.map((grp) => (
                <div key={grp.group} className="space-y-1">
                  <div className="px-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    {grp.group}
                  </div>
                  <div className="space-y-0.5">
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentPath === item.path;
                      return (
                        <button
                          key={item.path}
                          onClick={() => handleLinkClick(item.path)}
                          type="button"
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                            isActive
                              ? 'bg-[#1D4ED8] text-white font-semibold shadow-xs'
                              : 'text-slate-600 dark:text-slate-300 hover:text-[#0c1a30] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                          <span className="truncate">{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 space-y-2">
              {FREE_MODE && (
                <div className="px-1 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                  {t('free.badge')}
                </div>
              )}
              <ThemeToggle variant="full" />
              <LanguageSwitcher variant="full" />
              <button
                type="button"
                onClick={() => {
                  setMobileSidebarOpen(false);
                  setFeedbackModalOpen(true);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-950 border border-teal-200 dark:border-teal-800 rounded-lg cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>{t('sidebar.giveFeedback')}</span>
              </button>
              <button
                onClick={() => handleLinkClick('/')}
                type="button"
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Public Homepage</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar for Desktop */}
        <header className="hidden lg:flex h-16 bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 px-8 items-center justify-between sticky top-0 z-30">
          {/* Breadcrumb & Title */}
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span
              onClick={() => navigate('/dashboard')}
              className="hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
            >
              Bankora App
            </span>
            {breadcrumbs.map((b, i) => (
              <React.Fragment key={i}>
                <span className="text-slate-300 dark:text-slate-600">/</span>
                {b.path ? (
                  <span
                    onClick={() => navigate(b.path!)}
                    className="hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                  >
                    {b.label}
                  </span>
                ) : (
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{b.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Right Header items: Free Mode note + Theme + Language + Target Exam + User info + Logout */}
          <div className="flex items-center gap-2">
            {FREE_MODE && (
              <span className="hidden xl:inline text-[11px] font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap mr-1">
                {t('free.badge')}
              </span>
            )}
            <ThemeToggle variant="compact" />
            <LanguageSwitcher variant="compact" />
            <div
              onClick={() => navigate('/exams')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs cursor-pointer hover:border-blue-300 dark:hover:border-blue-500 transition-colors"
            >
              <span className="text-slate-600 dark:text-slate-400">Target:</span>
              <span className="font-bold text-[#0c1a30] dark:text-white max-w-[160px] truncate">
                {selectedExams.map((e) => e.code).join(', ')}
              </span>
              <span className="text-[10px] text-teal-700 dark:text-teal-300 font-medium capitalize hidden xl:inline">
                ({preferences.stage})
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
            </div>

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">{displayName}</span>
              <button
                onClick={handleLogout}
                type="button"
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
                title={t('nav.logout')}
              >
                <LogOut className="w-3 h-3" />
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-22 lg:pb-8 max-w-7xl w-full mx-auto">
          {/* Page Title Header */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
              {pageTitle}
            </h1>
            {pageDescription && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
                {pageDescription}
              </p>
            )}
          </div>

          {children}
        </main>
      </div>

      {/* Compact Mobile Thumb-Zone Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 pb-safe bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 px-1"
      >
        {[
          { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
          { label: 'Mocks', path: '/mock-tests', icon: Timer },
          { label: 'Papers', path: '/previous-year-papers', icon: FileText },
          { label: 'Games', path: '/games', icon: Gamepad2 },
        ].map((item) => {
          const Icon = item.icon;
          const active = currentPath === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => handleLinkClick(item.path)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'text-[#1D4ED8] dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <FeedbackModal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
      />
    </div>
  );
};
