/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Logo } from './Logo.tsx';
import { Menu, X, ArrowRight, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { LanguageSwitcher } from './common/LanguageSwitcher.tsx';
import { ThemeToggle } from './common/ThemeToggle.tsx';
import { PWAInstallButton } from './pwa/PWAInstallButton.tsx';
import { FREE_MODE, PAYMENTS_ENABLED } from '../config/features.ts';

interface NavbarProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { navigate } = useNavigation();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: t('nav.home'), href: '#home' },
    { name: t('nav.features'), href: '#features' },
    { name: t('nav.exams'), href: '#exams' },
    ...(!FREE_MODE && PAYMENTS_ENABLED ? [{ name: t('nav.pricing'), href: '#pricing' }] : []),
    { name: t('nav.feedback'), href: '#contact' },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (href === '#home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xs border-b border-slate-200/90 dark:border-slate-800'
          : 'bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          {/* Logo with Tagline */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, '#home')}
              className="flex items-center shrink-0 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg py-1"
              aria-label="Bankora AI Home"
            >
              <Logo showTagline={true} />
            </a>
            {FREE_MODE && (
              <span className="hidden xl:inline text-[11px] font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                {t('free.badge')}
              </span>
            )}
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0c1a30] dark:hover:text-white transition-colors relative py-1 whitespace-nowrap shrink-0 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Auth / Language / Theme / Session Buttons */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <ThemeToggle variant="compact" />
            <LanguageSwitcher variant="compact" />
            <PWAInstallButton variant="light" />
            {isAuthenticated ? (
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => navigate('/dashboard')}
                  type="button"
                  className="text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1e40af] px-3.5 py-2 rounded-xl shadow-xs transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>{t('nav.dashboard')}</span>
                </button>
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 max-w-[110px] truncate">{user?.name}</span>
                  <button
                    onClick={() => logout()}
                    type="button"
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg cursor-pointer transition-colors"
                    title={t('nav.logout')}
                    aria-label={t('nav.logout')}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  onClick={() => onOpenAuth('login')}
                  type="button"
                  className="text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#0c1a30] dark:hover:text-white px-3 py-2 rounded-lg hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                >
                  {t('nav.login')}
                </button>
                <button
                  onClick={() => onOpenAuth('signup')}
                  type="button"
                  className="text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1e40af] px-4 py-2 rounded-lg shadow-xs hover:shadow-sm transition-all whitespace-nowrap shrink-0 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer flex items-center gap-1.5"
                >
                  <span>{t('nav.getStarted')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center gap-1.5 md:hidden">
            <ThemeToggle variant="compact" />
            <LanguageSwitcher variant="compact" />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-2 pb-6 space-y-3 shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
          {FREE_MODE && (
            <div className="px-3 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
              {t('free.badge')}
            </div>
          )}
          <div className="space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="block px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#0c1a30] dark:hover:text-white"
              >
                {link.name}
              </a>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
            <ThemeToggle variant="full" />
            <LanguageSwitcher variant="full" />
            <PWAInstallButton variant="full" />
            {isAuthenticated ? (
              <>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{user?.name}</span>
                  <span className="text-slate-400 font-mono text-[10px]">{user?.email}</span>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/dashboard');
                  }}
                  type="button"
                  className="w-full text-center py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1e40af] rounded-lg shadow-xs cursor-pointer flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{t('nav.dashboard')}</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  type="button"
                  className="w-full text-center py-2 px-4 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-950 rounded-lg cursor-pointer min-h-[44px]"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  type="button"
                  className="w-full text-center py-2.5 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100/70 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg cursor-pointer min-h-[44px]"
                >
                  {t('nav.login')}
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('signup');
                  }}
                  type="button"
                  className="w-full text-center py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1e40af] rounded-lg shadow-xs cursor-pointer flex items-center justify-center gap-1.5 min-h-[44px]"
                >
                  <span>{t('nav.getStarted')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
