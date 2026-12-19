/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Logo } from './Logo.tsx';
import { FREE_MODE } from '../config/features.ts';
import { AVAILABLE_EXAMS } from '../context/PreferencesContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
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
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200/90 dark:border-slate-800 text-slate-600 dark:text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand & Description Column (6 cols on lg) */}
          <div className="lg:col-span-6 space-y-4">
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, '#home')}
              className="inline-block focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              <Logo showTagline={true} />
            </a>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
              Bankora AI is an intelligent banking, regulatory, and insurance exam preparation platform across 13 Indian languages — open and completely free for aspirants.
            </p>

            <div className="text-xs text-teal-800 dark:text-teal-300 font-medium">
              Tagline:{' '}
              <span className="italic text-slate-700 dark:text-slate-300">
                Prepare Smart. Practice Better. Achieve More.
              </span>
            </div>

            <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-normal pt-2 max-w-lg">
              Disclaimer: Bankora AI is an independent educational product. All examination names, acronyms, and trademarks (IBPS, SBI, RRB, RBI, NABARD, SEBI, SIDBI, EXIM, NHB, IRDAI, PFRDA, LIC, NIACL, NICL, OICL, UIIC, ESIC, ECGC, AIC) belong to their respective conducting authorities and are referenced strictly for identification purposes.
            </p>
          </div>

          {/* Quick Navigation Links */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="#home"
                  onClick={(e) => handleNavClick(e, '#home')}
                  className="hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  onClick={(e) => handleNavClick(e, '#features')}
                  className="hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#exams"
                  onClick={(e) => handleNavClick(e, '#exams')}
                  className="hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors"
                >
                  Exams ({AVAILABLE_EXAMS.length})
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleNavClick(e, '#contact')}
                  className="hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors"
                >
                  Feedback &amp; Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Supported Exams Quick List */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
              Covered Exams
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <li>IBPS PO / Clerk / SO, SBI PO / Clerk / SO, PNB, BoB &amp; Canara</li>
              <li>IBPS RRB PO, RRB Clerk &amp; Scale II / III</li>
              <li>RBI Grade A / B / Asst, NABARD, SEBI, SIDBI, EXIM, NHB, IRDAI, PFRDA</li>
              <li>NICL, NIACL, LIC, UIIC, OICL, GIC Re, ESIC, ECGC &amp; AIC MT</li>
              <li>IDBI JAM/Exec, South Indian / Federal / Karnataka &amp; State Co-op</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            &copy; {new Date().getFullYear()} Bankora AI. All rights reserved.
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span>{FREE_MODE ? t('free.badge') : '6-Month Free Launch Experiment Active'}</span>
            <span aria-hidden="true">·</span>
            <span>13 Indian Languages Supported</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
