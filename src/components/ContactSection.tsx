/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, Star, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { AVAILABLE_EXAMS } from '../context/PreferencesContext.tsx';
import { FREE_MODE } from '../config/features.ts';

interface PublicReview {
  id: string;
  userName: string;
  category: string;
  targetExam?: string;
  rating: number;
  comment: string;
  language: string;
  createdAt: string;
}

const FEEDBACK_CATEGORIES = [
  FREE_MODE ? 'Community Feedback' : '6-Month Free Experiment',
  'Exam Content',
  'Mock Tests',
  'Language / Translation',
  'AI Assistant',
  'Feature Request',
  'Bug Report',
];

export const ContactSection: React.FC = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [category, setCategory] = useState(FEEDBACK_CATEGORIES[0]);
  const [targetExam, setTargetExam] = useState('RBI Grade B');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');

  const [totalCount, setTotalCount] = useState(0);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [recentReviews, setRecentReviews] = useState<PublicReview[]>([]);

  useEffect(() => {
    if (user?.name && !name) setName(user.name);
    if (user?.email && !email) setEmail(user.email);
  }, [user?.name, user?.email]);

  const loadSummary = () => {
    fetch('/api/feedback')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setTotalCount(data.totalCount || 0);
          setAverageRating(data.averageRating ?? null);
          setRecentReviews(Array.isArray(data.recentReviews) ? data.recentReviews.slice(0, 3) : []);
        }
      })
      .catch(() => {
        // Ignore summary load error
      });
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (name.trim().length < 2 || message.trim().length < 4) {
      setErrorMsg('Please enter your name and at least 4 characters of feedback.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          userName: name.trim(),
          userEmail: email.trim() || undefined,
          category,
          targetExam: targetExam || undefined,
          rating,
          comment: message.trim(),
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save feedback.');
      }

      setSubmitted(true);
      setMessage('');
      loadSummary();
      setTimeout(() => {
        setSubmitted(false);
      }, 4500);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 md:py-20 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F8FAFC] dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-10 lg:p-12 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Info & Community Reviews Column */}
            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider">
                {t('nav.feedback')} · {FREE_MODE ? t('free.badge') : '6-Month Free Experiment'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                {t('feedback.title')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
                {t('feedback.subtitle')}
              </p>

              {/* Average Rating Summary */}
              {totalCount > 0 && (
                <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                    <span className="text-sm font-black text-[#0c1a30] dark:text-white">
                      {averageRating?.toFixed(1) ?? '5.0'} / 5
                    </span>
                  </div>
                  <span className="text-slate-300 dark:text-slate-600">|</span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {totalCount} Aspirant Review{totalCount > 1 ? 's' : ''}
                  </span>
                </div>
              )}

              <div className="pt-2 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-[#0c1a30] dark:text-white block">Support Email</span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono text-xs">support@bankora.ai</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-[#0c1a30] dark:text-white block">Exam &amp; Language Requests</span>
                    <span className="text-slate-500 dark:text-slate-400 text-xs">
                      Tell us which RBI, NICL, LIC, IBPS or regional language improvements you want next
                    </span>
                  </div>
                </div>
              </div>

              {recentReviews.length > 0 && (
                <div className="pt-3 space-y-2">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {t('feedback.recentTitle')}
                  </div>
                  <div className="space-y-2">
                    {recentReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#0c1a30] dark:text-white">{rev.userName}</span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3 h-3 ${
                                  s <= rev.rating ? 'text-amber-500 fill-amber-400' : 'text-slate-200 dark:text-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 line-clamp-2">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Feedback Form */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-950 p-6 sm:p-7 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
              {submitted ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-300 flex items-center justify-center mx-auto border border-teal-200 dark:border-teal-800">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-[#0c1a30] dark:text-white">
                    {t('feedback.successTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                    {t('feedback.successMsg')}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                      {t('feedback.title')}
                    </h3>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      Lang: {language}
                    </span>
                  </div>

                  {errorMsg && (
                    <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Star Rating */}
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      {t('feedback.ratingLabel')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onClick={() => setRating(starVal)}
                          className="p-1 rounded hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                          aria-label={`Rate ${starVal} stars`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              starVal <= rating
                                ? 'text-amber-500 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-1">{rating}/5</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                        {t('feedback.categoryLabel')}
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-hidden focus:border-[#1D4ED8]"
                      >
                        {FEEDBACK_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                        {t('feedback.examLabel')}
                      </label>
                      <select
                        value={targetExam}
                        onChange={(e) => setTargetExam(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-hidden focus:border-[#1D4ED8]"
                      >
                        <option value="General">General / All Exams</option>
                        {AVAILABLE_EXAMS.map((ex) => (
                          <option key={ex.id} value={ex.code}>
                            {ex.code} ({ex.category})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                      {t('feedback.commentLabel')}
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder={t('feedback.commentPlaceholder')}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:bg-slate-400 text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer min-h-[42px]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Submitting...' : t('feedback.submitBtn')}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
