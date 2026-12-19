/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  Send,
  CheckCircle2,
  AlertCircle,
  MessageSquareHeart,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { AVAILABLE_EXAMS } from '../../context/PreferencesContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';

export type ClientFeedbackCategory =
  | '6-Month Free Experiment'
  | 'Exam Content'
  | 'Mock Tests'
  | 'Language / Translation'
  | 'AI Assistant'
  | 'Feature Request'
  | 'Bug Report';

const CATEGORIES: ClientFeedbackCategory[] = [
  '6-Month Free Experiment',
  'Exam Content',
  'Mock Tests',
  'Language / Translation',
  'AI Assistant',
  'Feature Request',
  'Bug Report',
];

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

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCategory?: ClientFeedbackCategory;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  defaultCategory = '6-Month Free Experiment',
}) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [rating, setRating] = useState<number>(5);
  const [category, setCategory] = useState<ClientFeedbackCategory>(defaultCategory);
  const [targetExam, setTargetExam] = useState<string>('');
  const [userName, setUserName] = useState<string>(user?.name || '');
  const [comment, setComment] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recentReviews, setRecentReviews] = useState<PublicReview[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [totalReviews, setTotalReviews] = useState<number>(0);

  const loadSummary = async () => {
    try {
      const res = await fetch('/api/feedback');
      if (res.ok) {
        const data = await res.json();
        setRecentReviews(Array.isArray(data.recentReviews) ? data.recentReviews.slice(0, 4) : []);
        setAvgRating(typeof data.averageRating === 'number' ? data.averageRating : null);
        setTotalReviews(typeof data.totalCount === 'number' ? data.totalCount : 0);
      }
    } catch {
      // Non-blocking feedback summary fetch
    }
  };

  useEffect(() => {
    if (isOpen) {
      setCategory(defaultCategory);
      setUserName(user?.name || '');
      setSubmitted(false);
      setErrorMsg(null);
      loadSummary();
    }
  }, [isOpen, defaultCategory, user?.name]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (userName.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (comment.trim().length < 4) {
      setErrorMsg('Please write at least a brief sentence of feedback.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          userName: userName.trim(),
          userEmail: user?.email,
          category,
          targetExam: targetExam || undefined,
          rating,
          comment: comment.trim(),
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit feedback.');
      }
      setSubmitted(true);
      setComment('');
      loadSummary();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1a30]/70 dark:bg-black/75 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="bg-[#0c1a30] dark:bg-slate-950 text-white px-5 py-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 border-b border-slate-800">
          <div className="space-y-0.5">
            <div className="text-[11px] font-semibold text-teal-300 flex items-center gap-1.5">
              <MessageSquareHeart className="w-3.5 h-3.5" />
              <span>6-Month Free Experiment Feedback</span>
              {avgRating !== null && (
                <span className="text-slate-300 font-mono">
                  · {avgRating}/5 ({totalReviews} reviews)
                </span>
              )}
            </div>
            <h2 id="feedback-modal-title" className="text-base sm:text-lg font-extrabold">
              {t('feedback.title')}
            </h2>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close feedback modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{t('feedback.subtitle')}</p>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {submitted ? (
            <div className="py-6 text-center space-y-3 bg-emerald-50/70 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 p-5">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h3 className="text-base font-extrabold text-[#0c1a30] dark:text-white">
                {t('feedback.successTitle')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                {t('feedback.successMsg')}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-bold cursor-pointer hover:bg-emerald-100/60 dark:hover:bg-slate-700"
              >
                Submit Another Feedback
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Rating Stars */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t('feedback.ratingLabel')}
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="e.g. Aarav Patel"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t('feedback.categoryLabel')}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ClientFeedbackCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-white bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t('feedback.examLabel')}
                </label>
                <select
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-white bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                >
                  <option value="">All Banking &amp; Insurance Exams</option>
                  {AVAILABLE_EXAMS.map((ex) => (
                    <option key={ex.id} value={ex.code}>
                      {ex.name} ({ex.authority})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t('feedback.commentLabel')}
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t('feedback.commentPlaceholder')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:bg-slate-400 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors min-h-[42px]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>{t('feedback.submitBtn')}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Recent Verified Reviews */}
          {recentReviews.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-bold text-[#0c1a30] dark:text-white">
                {t('feedback.recentTitle')}
              </div>
              <div className="space-y-2">
                {recentReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#0c1a30] dark:text-white">
                        {rev.userName} ·{' '}
                        <span className="font-medium text-teal-700 dark:text-teal-300">{rev.category}</span>
                        {rev.targetExam ? ` · ${rev.targetExam}` : ''}
                      </span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                        {'★'.repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
