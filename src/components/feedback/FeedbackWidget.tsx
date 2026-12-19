/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { MessageSquarePlus, Star, X, CheckCircle2, Send } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import { useNavigation } from '../../context/NavigationContext.tsx';

export const FEEDBACK_STORAGE_KEY = 'bankora_feedback_entries_v1';

const FEEDBACK_TYPES = [
  'UI/UX',
  'Feature Request',
  'Exam Content',
  'Bug',
  'Games',
  'Other',
] as const;

type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export interface StoredFeedbackEntry {
  id: string;
  rating: number;
  type: FeedbackType;
  contact?: string;
  message: string;
  pagePath: string;
  timestamp: string;
}

export const FeedbackWidget: React.FC = () => {
  const { t } = useLanguage();
  const { currentPath } = useNavigation();

  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [feedbackType, setFeedbackType] = useState<FeedbackType>('Feature Request');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [examActive, setExamActive] = useState(() =>
    typeof document !== 'undefined' && document.body.classList.contains('bankora-exam-active')
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncExamClass = () => {
      setExamActive(document.body.classList.contains('bankora-exam-active'));
    };
    syncExamClass();
    const observer = new MutationObserver(syncExamClass);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  if (examActive) {
    return null;
  }

  const normalizedPath = currentPath.split('#')[0].replace(/\/+$/, '') || '/';
  const isPublicRoute =
    normalizedPath === '/' ||
    normalizedPath === '/login' ||
    normalizedPath === '/register' ||
    normalizedPath === '/forgot-password';

  const handleOpen = () => {
    setSubmitted(false);
    setError('');
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      setError('Please write a short note before submitting.');
      return;
    }

    const entry: StoredFeedbackEntry = {
      id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      rating,
      type: feedbackType,
      contact: contact.trim() || undefined,
      message: trimmedMessage,
      pagePath: currentPath || window.location.pathname || '/',
      timestamp: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      const existing: StoredFeedbackEntry[] = raw ? JSON.parse(raw) : [];
      const next = Array.isArray(existing) ? [entry, ...existing].slice(0, 100) : [entry];
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues cleanly
    }

    setMessage('');
    setContact('');
    setError('');
    setSubmitted(true);
  };

  return (
    <>
      {/* Floating Bottom-Right Feedback Trigger */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label={t('feedbackWidget.button')}
        className={`fixed ${
          isPublicRoute ? 'bottom-4' : 'bottom-16 lg:bottom-4'
        } right-3 sm:right-4 z-40 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#0c1a30] dark:bg-slate-800 hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-lg border border-white/15 dark:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
      >
        <MessageSquarePlus className="w-4 h-4 text-teal-300 shrink-0" />
        <span className="hidden sm:inline">{t('feedbackWidget.button')}</span>
      </button>

      {/* Compact Feedback Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0c1a30]/55 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-widget-heading"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0c1a30] dark:bg-slate-950 text-white px-5 py-4 flex items-start justify-between gap-3 border-b border-slate-800">
              <div>
                <h2 id="feedback-widget-heading" className="text-base font-extrabold">
                  {t('feedbackWidget.title')}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">{t('feedbackWidget.subtitle')}</p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close feedback modal"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-extrabold text-[#0c1a30] dark:text-white">
                  {t('feedbackWidget.thanksTitle')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t('feedbackWidget.thanksMsg')}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {/* 1-5 Star Rating */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('feedbackWidget.ratingLabel')}
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= rating;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-500'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 hover:text-amber-400'
                          }`}
                        >
                          <Star className={`w-5 h-5 ${active ? 'fill-amber-400' : ''}`} />
                        </button>
                      );
                    })}
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-2 tabular-nums">
                      {rating}/5
                    </span>
                  </div>
                </div>

                {/* Feedback Type Dropdown */}
                <div>
                  <label
                    htmlFor="feedback-widget-type"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    {t('feedbackWidget.typeLabel')}
                  </label>
                  <select
                    id="feedback-widget-type"
                    value={feedbackType}
                    onChange={(e) => setFeedbackType(e.target.value as FeedbackType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-medium text-[#0c1a30] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#1D4ED8]"
                  >
                    {FEEDBACK_TYPES.map((typeOption) => (
                      <option key={typeOption} value={typeOption}>
                        {typeOption}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Optional Contact / Handle */}
                <div>
                  <label
                    htmlFor="feedback-widget-contact"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    {t('feedbackWidget.contactLabel')}
                  </label>
                  <input
                    id="feedback-widget-contact"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={t('feedbackWidget.contactPlaceholder')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-[#0c1a30] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>

                {/* Message Box */}
                <div>
                  <label
                    htmlFor="feedback-widget-message"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    {t('feedbackWidget.messageLabel')}
                  </label>
                  <textarea
                    id="feedback-widget-message"
                    rows={3}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={t('feedbackWidget.messagePlaceholder')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-[#0c1a30] dark:text-white resize-none focus:outline-hidden focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                  {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-1">{error}</p>}
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#0c1a30] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t('feedbackWidget.submitBtn')}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
