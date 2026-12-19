/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import {
  CACategory,
  CA_CATEGORIES,
  CurrentAffairsItem,
  CAQuiz,
  CAQuizAttempt,
} from '../types/currentAffairs.ts';
import {
  VERIFIED_CURRENT_AFFAIRS_DATA,
  CURRENT_AFFAIRS_METADATA,
} from '../data/currentAffairsData.ts';
import { VERIFIED_CA_QUIZZES } from '../data/currentAffairsQuizzes.ts';
import {
  getBookmarkedCAIds,
  toggleCABookmark,
  saveCAQuizAttempt,
  getCAQuizHistory,
  getCAStudentAnalytics,
} from '../utils/currentAffairsStorage.ts';
import { evaluateStudentAnswer } from '../utils/answerEvaluation.ts';
import {
  Globe,
  Newspaper,
  BookOpen,
  Bookmark,
  Calendar,
  ExternalLink,
  ShieldCheck,
  Award,
  Sparkles,
  Bot,
  Send,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Flame,
  Search,
  Check,
  ChevronRight,
  Clock,
  Play,
  ArrowRight,
  FileText,
} from 'lucide-react';

export const CurrentAffairsPage: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const { primaryExam } = usePreferences();

  // Active View Tabs: 'feed' | 'monthly-capsule' | 'quizzes'
  const [activeMainTab, setActiveMainTab] = useState<'feed' | 'monthly-capsule' | 'quizzes'>('feed');

  // Category & Filter State
  const [selectedCategory, setSelectedCategory] = useState<CACategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyBookmarked, setOnlyBookmarked] = useState<boolean>(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => getBookmarkedCAIds(userId));

  // Active Quiz Playing State
  const [activeQuiz, setActiveQuiz] = useState<CAQuiz | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<CAQuizAttempt | null>(null);

  // Student Analytics
  const [analytics, setAnalytics] = useState(() => getCAStudentAnalytics(userId));

  // AI Tutor State
  const [tutorQuery, setTutorQuery] = useState<string>('');
  const [tutorMessages, setTutorMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: `Hello! I am your Bankora AI Banking & Current Affairs Tutor. Ask me anything about the latest RBI circulars, repo rate corridors, Union Budget figures, or government schemes!`,
    },
  ]);
  const [isTutorLoading, setIsTutorLoading] = useState<boolean>(false);

  // Filtered Current Affairs Feed
  const filteredFeed = useMemo(() => {
    return VERIFIED_CURRENT_AFFAIRS_DATA.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (onlyBookmarked && !bookmarkedIds.includes(item.id)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesSummary = item.summary.toLowerCase().includes(q);
        const matchesFacts = item.keyFacts.some((f) => f.toLowerCase().includes(q));
        const matchesTags = item.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesSummary && !matchesFacts && !matchesTags) return false;
      }
      return true;
    });
  }, [selectedCategory, onlyBookmarked, bookmarkedIds, searchQuery]);

  // Handle Bookmark Toggle
  const handleToggleBookmark = (id: string) => {
    const isNow = toggleCABookmark(id, userId);
    setBookmarkedIds(getBookmarkedCAIds(userId));
    setAnalytics(getCAStudentAnalytics(userId));
  };

  // Launch a Quiz
  const handleStartQuiz = (quiz: CAQuiz) => {
    setActiveQuiz(quiz);
    setQuizAnswers({});
    setIsQuizSubmitted(false);
    setQuizResult(null);
    setActiveMainTab('quizzes');
  };

  // Select an option during active quiz
  const handleSelectQuizOption = (questionId: string, optionIndex: number) => {
    if (isQuizSubmitted) return;
    setQuizAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  // Submit Active Quiz
  const handleSubmitQuiz = () => {
    if (!activeQuiz || isQuizSubmitted) return;

    let correctCount = 0;
    let incorrectCount = 0;

    activeQuiz.questions.forEach((q) => {
      const selected = quizAnswers[q.id];
      if (typeof selected === 'number') {
        if (selected === q.correctOptionIndex) {
          correctCount++;
        } else {
          incorrectCount++;
        }
      }
    });

    const attemptedCount = correctCount + incorrectCount;
    const accuracy =
      attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
    // Score: +1 for correct, -0.25 for incorrect
    const score = Number(Math.max(0, correctCount * 1.0 - incorrectCount * 0.25).toFixed(2));

    const record = saveCAQuizAttempt(
      {
        quizId: activeQuiz.id,
        quizTitle: activeQuiz.title,
        userId,
        totalQuestions: activeQuiz.questions.length,
        attemptedCount,
        correctCount,
        incorrectCount,
        accuracyPercentage: accuracy,
        score,
        maxScore: activeQuiz.questions.length,
        answers: quizAnswers,
      },
      userId
    );

    setQuizResult(record);
    setIsQuizSubmitted(true);
    setAnalytics(getCAStudentAnalytics(userId));
  };

  // Send AI Tutor Message
  const handleSendTutorQuery = async (queryText?: string) => {
    const query = (queryText || tutorQuery).trim();
    if (!query || isTutorLoading) return;

    const userMsg = { sender: 'user' as const, text: query };
    setTutorMessages((prev) => [...prev, userMsg]);
    setTutorQuery('');
    setIsTutorLoading(true);

    try {
      const res = await fetch('/api/current-affairs/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          studentExam: primaryExam?.name || 'IBPS PO / SBI PO',
        }),
      });

      if (!res.ok) throw new Error('Failed to query tutor');
      const data = await res.json();

      setTutorMessages((prev) => [
        ...prev,
        { sender: 'ai', text: data.reply || 'No response available.' },
      ]);
    } catch (e) {
      console.error(e);
      setTutorMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `I encountered an issue connecting to the banking knowledge engine. Please try again.`,
        },
      ]);
    } finally {
      setIsTutorLoading(false);
    }
  };

  return (
    <AppLayout
      pageTitle="Current Affairs & Banking Awareness Hub"
      pageDescription="Verified daily news, monthly capsules, RBI circulars, and exam-oriented quizzes grounded in authentic official documentation."
      breadcrumbs={[{ label: 'Current Affairs' }]}
    >
      <div className="space-y-6">
        {/* 1. AUTHENTICITY AND VERIFIED SOURCING BANNER */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 shrink-0">
                <ShieldCheck className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-[#0c1a30] dark:text-white flex flex-wrap items-center gap-2">
                  <span>Authentic Verified Data Guarantee</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-transparent dark:border-emerald-800 text-[10px] font-bold">
                    Official Sources Only
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Latest verified compilation date:{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {CURRENT_AFFAIRS_METADATA.latestVerifiedDate}
                  </strong>
                  .
                </p>
              </div>
            </div>

            {/* Quick Primary Source Badges */}
            <div className="flex items-center gap-2 flex-wrap text-[11px]">
              <a
                href="https://www.rbi.org.in"
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1.5 min-h-[36px] rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 transition-colors"
              >
                <span>RBI Portal</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href="https://pib.gov.in"
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1.5 min-h-[36px] rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 transition-colors"
              >
                <span>PIB Releases</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href="https://www.indiabudget.gov.in"
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1.5 min-h-[36px] rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 transition-colors"
              >
                <span>Union Budget</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2 leading-relaxed">
            <HelpCircle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <span>
              {CURRENT_AFFAIRS_METADATA.liveFeedNotice}
            </span>
          </div>
        </div>

        {/* 2. STUDENT STATS BAR */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <span className="text-slate-500 dark:text-slate-400 text-[11px] font-semibold">Total Verified Topics</span>
            <div className="text-2xl font-black text-[#0c1a30] dark:text-white">{VERIFIED_CURRENT_AFFAIRS_DATA.length}</div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">Across 12 core categories</span>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <span className="text-slate-500 dark:text-slate-400 text-[11px] font-semibold">Quizzes Completed</span>
            <div className="text-2xl font-black text-blue-700 dark:text-blue-400">{analytics.totalQuizzes}</div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">Authentic test submissions</span>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <span className="text-slate-500 dark:text-slate-400 text-[11px] font-semibold">Quiz Accuracy</span>
            <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
              {analytics.overallAccuracy !== null ? `${analytics.overallAccuracy}%` : '—'}
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">Negative marking factored</span>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <span className="text-slate-500 dark:text-slate-400 text-[11px] font-semibold">Bookmarked Notes</span>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">{analytics.bookmarkedCount}</div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">Saved for pre-exam review</span>
          </div>
        </div>

        {/* 3. MAIN SECTION TABS */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveMainTab('feed')}
            className={`px-4 py-2.5 min-h-[40px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeMainTab === 'feed'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Newspaper className="w-4 h-4" />
            <span>Category Feed &amp; Notes</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('monthly-capsule')}
            className={`px-4 py-2.5 min-h-[40px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeMainTab === 'monthly-capsule'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Monthly Pre-Exam Capsule</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('quizzes')}
            className={`px-4 py-2.5 min-h-[40px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeMainTab === 'quizzes'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Current Affairs Quizzes ({VERIFIED_CA_QUIZZES.length})</span>
          </button>
        </div>

        {/* =========================================================================
            TAB 1: 12-CATEGORY FEED AND REVISION NOTES
            ========================================================================= */}
        {activeMainTab === 'feed' && (
          <div className="space-y-6">
            {/* 12 Category Filter Pills */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <span>12 Content Categories</span>
                <span>{filteredFeed.length} Items Displayed</span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`px-3.5 py-1.5 min-h-[36px] rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === 'All'
                      ? 'bg-[#0c1a30] dark:bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  All Categories
                </button>
                {CA_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 min-h-[36px] rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#0c1a30] dark:bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Secondary Filter & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by keywords, RBI rate, scheme, or event..."
                    className="w-full min-h-[40px] pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlyBookmarked((prev) => !prev)}
                    className={`px-3 py-1.5 min-h-[40px] rounded-xl border font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                      onlyBookmarked
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${onlyBookmarked ? 'fill-amber-500' : ''}`} />
                    <span>Bookmarked Notes ({bookmarkedIds.length})</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Current Affairs Cards Grid */}
            <div className="space-y-4">
              {filteredFeed.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 text-center border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs space-y-2">
                  <Newspaper className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                  <div className="font-bold text-slate-700 dark:text-slate-200">No Articles Match Your Filters</div>
                  <p>Try resetting the category filter or searching for broader terms.</p>
                </div>
              ) : (
                filteredFeed.map((item) => {
                  const isBookmarked = bookmarkedIds.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                    >
                      {/* Card Header */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-bold text-[10px] uppercase tracking-wider border border-transparent dark:border-blue-800">
                              {item.category}
                            </span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                              <span>Event: {item.eventDate}</span>
                            </span>
                            <span className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500">
                              Pub: {item.publicationDate}
                            </span>
                          </div>
                          <h3 className="text-base sm:text-lg font-extrabold text-[#0c1a30] dark:text-white leading-snug">
                            {item.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(item.id)}
                            className={`p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                              isBookmarked
                                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400'
                                : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark this note'}
                          >
                            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {/* Summary */}
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-normal">
                        {item.summary}
                      </p>

                      {/* Key Facts Bullet Points */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                          Key Facts for Instant Revision:
                        </span>
                        <ul className="text-xs text-slate-800 dark:text-slate-200 space-y-1.5">
                          {item.keyFacts.map((fact, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                              <span>{fact}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Why It Matters for Banking Exams */}
                      <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800 text-xs text-blue-950 dark:text-blue-100 space-y-1">
                        <strong className="block font-bold text-blue-900 dark:text-blue-300 text-[11px] uppercase tracking-wider">
                          Why It Matters for Banking Exams (Prelims / Mains / Interview):
                        </strong>
                        <p className="leading-relaxed">{item.whyItMatters}</p>
                      </div>

                      {/* Memory Aid / Mnemonic */}
                      {item.memoryAid && (
                        <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                          <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 fill-amber-500" />
                          <div>
                            <strong className="font-bold text-amber-900 dark:text-amber-300">Retention Trick / Mnemonic: </strong>
                            <span>{item.memoryAid}</span>
                          </div>
                        </div>
                      )}

                      {/* Source Citation & Working Link */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-600 dark:text-slate-300">Verified Source:</span>
                          <span className="text-slate-800 dark:text-slate-200">{item.sourceName}</span>
                        </div>

                        {item.sourceUrl && (
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 hover:underline inline-flex items-center gap-1 font-semibold"
                          >
                            <span>Verify on Official Portal</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: MONTHLY PRE-EXAM CAPSULE
            ========================================================================= */}
        {activeMainTab === 'monthly-capsule' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider">
                <Award className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                <span>Pre-Exam Power Revision</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0c1a30] dark:text-white">
                Monthly Banking &amp; Financial Master Capsule (October 2024)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                High-yield compilation of all critical regulatory, monetary, and scheme updates for last-minute revision before SBI PO, IBPS PO, and Clerk Mains.
              </p>
            </div>

            {/* Quick Master Capsule Table */}
            <div className="space-y-4">
              {VERIFIED_CURRENT_AFFAIRS_DATA.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {idx + 1}. {item.title}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-transparent dark:border-blue-800 text-[10px] font-semibold shrink-0">
                      {item.category}
                    </span>
                  </div>

                  <div className="text-slate-700 dark:text-slate-200 leading-relaxed pl-4 border-l-2 border-blue-500">
                    {item.summary}
                  </div>

                  {item.memoryAid && (
                    <div className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-transparent dark:border-amber-800 p-2 rounded-lg font-medium">
                      ★ <strong>Memory Key:</strong> {item.memoryAid}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: CURRENT AFFAIRS QUIZZES
            ========================================================================= */}
        {activeMainTab === 'quizzes' && (
          <div className="space-y-6">
            {!activeQuiz ? (
              // Quiz Catalog
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {VERIFIED_CA_QUIZZES.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider inline-block">
                        {quiz.category}
                      </span>
                      <h3 className="text-base font-extrabold text-[#0c1a30] dark:text-white leading-snug">
                        {quiz.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {quiz.description}
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-medium">
                        <span>Questions:</span>
                        <strong className="text-slate-800 dark:text-slate-200">{quiz.questions.length} Qs</strong>
                      </div>
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-medium">
                        <span>Marking Scheme:</span>
                        <span className="text-amber-700 dark:text-amber-400 font-semibold">+1.0 / -0.25</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartQuiz(quiz)}
                        className="w-full py-2.5 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Timed Drill</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              // Active Quiz Screen
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                      {activeQuiz.category}
                    </span>
                    <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white">
                      {activeQuiz.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveQuiz(null)}
                      className="px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Exit Quiz
                    </button>
                  </div>
                </div>

                {/* Question Cards List */}
                <div className="space-y-6">
                  {activeQuiz.questions.map((q, qIdx) => {
                    const selected = quizAnswers[q.id];
                    const isSelected = typeof selected === 'number';
                    const isCorrect = isSelected && selected === q.correctOptionIndex;

                    return (
                      <div
                        key={q.id}
                        className={`p-4 sm:p-5 rounded-2xl border transition-all text-xs space-y-3 ${
                          isQuizSubmitted
                            ? isCorrect
                              ? 'bg-emerald-50/30 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                              : isSelected
                              ? 'bg-rose-50/30 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                              : 'bg-slate-50/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-900 dark:text-white">
                            Question {qIdx + 1} of {activeQuiz.questions.length}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            Event Date: {q.eventDate}
                          </span>
                        </div>

                        <h4 className="text-sm font-semibold text-[#0c1a30] dark:text-white leading-relaxed">
                          {q.questionText}
                        </h4>

                        {/* Options */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isOptSelected = selected === optIdx;
                            const isOptCorrect = q.correctOptionIndex === optIdx;

                            let optClass = 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';
                            if (isQuizSubmitted) {
                              if (isOptCorrect) {
                                optClass = 'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 font-bold';
                              } else if (isOptSelected && !isCorrect) {
                                optClass = 'bg-rose-100 dark:bg-rose-950/70 border-rose-300 dark:border-rose-700 text-rose-950 dark:text-rose-200 font-semibold';
                              }
                            } else if (isOptSelected) {
                              optClass = 'bg-blue-600 text-white border-blue-600 font-bold';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={isQuizSubmitted}
                                onClick={() => handleSelectQuizOption(q.id, optIdx)}
                                className={`p-3 min-h-[44px] rounded-xl border text-left text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${optClass}`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-md bg-black/10 dark:bg-white/10 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                                    {String.fromCharCode(65 + optIdx)}
                                  </span>
                                  <span>{opt}</span>
                                </div>

                                {isQuizSubmitted && isOptCorrect && (
                                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Solution & Official Source Citation if submitted */}
                        {isQuizSubmitted && (
                          <div className="p-3 bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-xl space-y-1 text-xs">
                            <strong className="block font-bold text-blue-900 dark:text-blue-300 text-[11px] uppercase tracking-wider">
                              Verified Solution &amp; Source:
                            </strong>
                            <p className="text-blue-950 dark:text-blue-100 leading-relaxed">{q.explanation}</p>
                            <div className="pt-1 text-[11px] flex flex-wrap items-center gap-1.5 text-blue-700 dark:text-blue-300">
                              <span>Source: {q.sourceName}</span>
                              {q.sourceUrl && (
                                <a
                                  href={q.sourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="underline font-semibold inline-flex items-center gap-0.5 ml-2"
                                >
                                  <span>Official Link</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Submit / Finish Action */}
                {!isQuizSubmitted ? (
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      className="px-6 py-2.5 min-h-[44px] rounded-2xl bg-[#1D4ED8] hover:bg-blue-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      <span>Submit Quiz for Evaluation</span>
                    </button>
                  </div>
                ) : (
                  // Summary Banner
                  <div className="p-5 bg-gradient-to-br from-[#0c1a30] to-[#152a4a] text-white rounded-2xl space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3">
                      <div>
                        <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider">
                          Quiz Evaluation Complete
                        </span>
                        <h4 className="text-lg font-bold">Your Score: {quizResult?.score} / {quizResult?.maxScore} Marks</h4>
                      </div>
                      <div className="sm:text-right">
                        <span className="text-xs text-slate-300">Accuracy:</span>
                        <div className="text-xl font-black text-emerald-400">
                          {quizResult?.accuracyPercentage}%
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-1">
                      <span className="text-slate-300">
                        {quizResult?.correctCount} Correct · {quizResult?.incorrectCount} Incorrect (-{(quizResult?.incorrectCount || 0) * 0.25} negative mark penalty)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStartQuiz(activeQuiz)}
                        className="px-4 py-2 min-h-[40px] rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0c1a30] font-bold text-xs transition-colors cursor-pointer self-start sm:self-auto"
                      >
                        Retake Quiz
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. EMBEDDED AI CURRENT AFFAIRS & BANKING TUTOR */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 shrink-0">
                <Bot className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-[#0c1a30] dark:text-white">
                  Bankora AI Current Affairs &amp; Banking Tutor
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ask policy explanations, exam relevance, or memory tricks for any financial or general awareness topic.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Prompt Pills */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <span className="text-slate-400 dark:text-slate-500 text-[11px] font-semibold">Suggested Questions:</span>
            {[
              'Explain latest RBI repo update simply',
              'Why does 4.9% fiscal deficit matter for Mains?',
              'Explain Mudra Tarun Plus loan cap',
              'What are the 3 pillars of Prompt Corrective Action?',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSendTutorQuery(q)}
                className="px-3 py-1.5 min-h-[36px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-700 dark:hover:text-blue-300 text-slate-700 dark:text-slate-200 text-[11px] font-medium transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Tutor Chat Window */}
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 max-h-72 overflow-y-auto space-y-3 text-xs">
            {tutorMessages.map((msg, i) => (
              <div
                key={i}
                className={`p-3.5 rounded-2xl max-w-2xl leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#1D4ED8] text-white ml-auto font-medium'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-2xs'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
              </div>
            ))}
            {isTutorLoading && (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs flex items-center gap-2 max-w-xs">
                <RotateCcw className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                <span>Consulting banking knowledge engine...</span>
              </div>
            )}
          </div>

          {/* Tutor Input Box */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={tutorQuery}
              onChange={(e) => setTutorQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendTutorQuery();
              }}
              placeholder="Ask a question about banking awareness, monetary policy, or schemes..."
              className="flex-1 min-h-[44px] p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              disabled={isTutorLoading || !tutorQuery.trim()}
              onClick={() => handleSendTutorQuery()}
              className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-[#1D4ED8] hover:bg-blue-600 disabled:opacity-50 text-white cursor-pointer transition-colors shadow-xs shrink-0"
              title="Send question to AI Tutor"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
