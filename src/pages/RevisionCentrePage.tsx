/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { useStudyTasks, TaskSubject, TaskPriority } from '../context/TaskContext.tsx';
import {
  Flashcard,
  FlashcardRating,
  FlashcardSubject,
  SpacedRepetitionStats,
  StudentCardProgress,
} from '../types/revision.ts';
import {
  getAllAvailableFlashcards,
  getStudentCardProgressMap,
  recordFlashcardReview,
  toggleCardBookmark,
  getSpacedRepetitionStats,
  generateReviseTodayQueue,
  saveCustomFlashcard,
  INTERVAL_DAYS,
} from '../utils/spacedRepetition.ts';
import { getTodayDateString } from '../utils/dailyCoachStorage.ts';
import {
  RotateCcw,
  Sparkles,
  BookOpen,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  Clock,
  Flame,
  Award,
  ChevronLeft,
  ChevronRight,
  Plus,
  HelpCircle,
  Eye,
  Check,
  Calendar,
  Layers,
  Filter,
  Zap,
  ArrowRight,
  FileText,
  Search,
} from 'lucide-react';

const SUBJECTS_LIST: FlashcardSubject[] = [
  'Quantitative Aptitude',
  'Reasoning Ability',
  'English Language',
  'Banking Awareness',
  'General Awareness',
  'Current Affairs',
];

export const RevisionCentrePage: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const { primaryExam, preferences } = usePreferences();
  const { addTask } = useStudyTasks();

  // Active Subject & Filter States
  const [selectedSubject, setSelectedSubject] = useState<FlashcardSubject | 'All'>('All');
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [selectedStage, setSelectedStage] = useState<'All' | 'Prelims' | 'Mains'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'all' | 'due' | 'difficult' | 'bookmarked' | 'mastered'>('all');

  // Deck & Card Player State
  const [deck, setDeck] = useState<Flashcard[]>([]);
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [progressMap, setProgressMap] = useState<Record<string, StudentCardProgress>>({});
  const [stats, setStats] = useState<SpacedRepetitionStats>({
    cardsDueToday: 0,
    cardsOverdue: 0,
    upcomingReviews: 0,
    cardsMastered: 0,
    totalCardsReviewed: 0,
    revisionStreakDays: 0,
    difficultCardsCount: 0,
  });

  // "Revise Today" modal & duration state
  const [isReviseTodayActive, setIsReviseTodayActive] = useState<boolean>(false);
  const [reviseDuration, setReviseDuration] = useState<number>(15);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // AI Flashcard Generator Modal State
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [aiTopicInput, setAiTopicInput] = useState<string>('');
  const [aiSubjectInput, setAiSubjectInput] = useState<FlashcardSubject>('Quantitative Aptitude');
  const [aiCardCount, setAiCardCount] = useState<number>(5);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedDraftCards, setGeneratedDraftCards] = useState<Flashcard[]>([]);
  const [selectedDraftIndices, setSelectedDraftIndices] = useState<Record<number, boolean>>({});
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  // Manual Custom Card Creator Modal State
  const [isCustomCardModalOpen, setIsCustomCardModalOpen] = useState<boolean>(false);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [customExplanation, setCustomExplanation] = useState<string>('');
  const [customTip, setCustomTip] = useState<string>('');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [customSubject, setCustomSubject] = useState<FlashcardSubject>('Banking Awareness');

  // Load cards and progress on mount / updates
  const refreshDeckAndStats = useCallback(() => {
    const pMap = getStudentCardProgressMap(userId);
    setProgressMap(pMap);
    const newStats = getSpacedRepetitionStats(userId, selectedSubject);
    setStats(newStats);

    const all = getAllAvailableFlashcards(userId);
    const filtered = all.filter((card) => {
      // Subject filter
      if (selectedSubject !== 'All' && card.subject !== selectedSubject) return false;
      // Topic filter
      if (selectedTopic !== 'All' && card.topic !== selectedTopic) return false;
      // Stage filter
      if (selectedStage !== 'All' && card.stage && card.stage !== 'Both' && card.stage !== selectedStage) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesPrompt = card.frontPrompt.toLowerCase().includes(q);
        const matchesTopic = card.topic.toLowerCase().includes(q);
        const matchesExpl = card.backExplanation.toLowerCase().includes(q);
        if (!matchesPrompt && !matchesTopic && !matchesExpl) return false;
      }

      // Filter Mode
      const prog = pMap[card.id];
      if (filterMode === 'bookmarked') {
        return prog?.isBookmarked;
      }
      if (filterMode === 'difficult') {
        const lastAttempt = prog?.reviewHistory?.[prog.reviewHistory.length - 1];
        return lastAttempt?.rating === 'Difficult' && !prog?.isMastered;
      }
      if (filterMode === 'mastered') {
        return prog?.isMastered;
      }
      if (filterMode === 'due') {
        const endOfToday = new Date().setHours(23, 59, 59, 999);
        return !prog || !prog.nextReviewDueTimestamp || prog.nextReviewDueTimestamp <= endOfToday;
      }

      return true;
    });

    setDeck(filtered);
    setActiveCardIndex(0);
    setIsFlipped(false);
  }, [userId, selectedSubject, selectedTopic, selectedStage, searchQuery, filterMode]);

  useEffect(() => {
    refreshDeckAndStats();
  }, [refreshDeckAndStats]);

  // Active Card Reference
  const activeCard: Flashcard | undefined = deck[activeCardIndex];
  const activeProgress: StudentCardProgress | undefined = activeCard
    ? progressMap[activeCard.id]
    : undefined;

  // Available topics for the selected subject
  const availableTopics = useMemo(() => {
    const all = getAllAvailableFlashcards(userId);
    const topics = new Set<string>();
    all.forEach((c) => {
      if (selectedSubject === 'All' || c.subject === selectedSubject) {
        topics.add(c.topic);
      }
    });
    return Array.from(topics);
  }, [userId, selectedSubject]);

  // Handle Card Flip
  const handleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  // Handle Rating Click
  const handleRateCard = (rating: FlashcardRating) => {
    if (!activeCard) return;

    const updated = recordFlashcardReview({
      cardId: activeCard.id,
      rating,
      card: activeCard,
      userId,
    });

    setProgressMap((prev) => ({
      ...prev,
      [activeCard.id]: updated,
    }));

    // Update stats
    setStats(getSpacedRepetitionStats(userId, selectedSubject));

    // Auto-advance to next card
    if (activeCardIndex < deck.length - 1) {
      setActiveCardIndex((i) => i + 1);
      setIsFlipped(false);
    } else {
      setIsFlipped(false);
    }
  };

  // Toggle Bookmark on current card
  const handleToggleBookmark = () => {
    if (!activeCard) return;
    const newStatus = toggleCardBookmark(activeCard.id, activeCard, userId);
    setProgressMap((prev) => {
      const existing = prev[activeCard.id] || {
        cardId: activeCard.id,
        userId,
        subject: activeCard.subject,
        topic: activeCard.topic,
        reviewHistory: [],
        consecutiveGoodEasy: 0,
        isMastered: false,
        lastReviewedTimestamp: null,
        nextReviewDueTimestamp: null,
        isBookmarked: false,
      };
      return {
        ...prev,
        [activeCard.id]: {
          ...existing,
          isBookmarked: newStatus,
        },
      };
    });
  };

  // Start "Revise Today" smart session
  const handleStartReviseToday = () => {
    const queue = generateReviseTodayQueue({
      userId,
      durationMinutes: reviseDuration,
      subject: selectedSubject,
    });
    if (queue.length > 0) {
      setDeck(queue);
      setActiveCardIndex(0);
      setIsFlipped(false);
      setIsReviseTodayActive(true);
    }
  };

  // Sync today's revision queue with the Study Planner Task list
  const handleSyncToStudyPlanner = () => {
    const today = getTodayDateString();
    const count = deck.length;
    const taskSubject: TaskSubject =
      selectedSubject === 'Quantitative Aptitude'
        ? 'Quantitative Aptitude'
        : selectedSubject === 'Reasoning Ability'
        ? 'Reasoning Ability'
        : selectedSubject === 'English Language'
        ? 'English Language'
        : selectedSubject === 'Banking Awareness' ||
          selectedSubject === 'General Awareness' ||
          selectedSubject === 'Current Affairs'
        ? 'General Awareness and Current Affairs'
        : 'Revision';

    addTask({
      title: `AI Flashcards Spaced Repetition Drill (${count} Cards)`,
      subject: taskSubject,
      date: today,
      durationMinutes: reviseDuration,
      priority: 'High',
      completed: false,
      notes: `Targeted review covering ${selectedSubject !== 'All' ? selectedSubject : 'all high-yield subjects'}. Mastered upon 2 consecutive Good/Easy ratings.`,
    });

    setSyncNotice(`Synced ${count}-card revision drill directly to your Study Planner!`);
    setTimeout(() => setSyncNotice(null), 4000);
  };

  // AI Flashcard Generation trigger
  const handleGenerateAiFlashcards = async () => {
    if (!aiTopicInput.trim()) return;
    setIsGenerating(true);
    setAiMessage(null);

    try {
      const res = await fetch('/api/revision/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: aiSubjectInput,
          topic: aiTopicInput.trim(),
          examName: primaryExam?.name || 'IBPS PO / SBI PO',
          stage: preferences.stage || 'Prelims',
          count: aiCardCount,
        }),
      });

      if (!res.ok) throw new Error('Generation failed');
      const data = await res.json();

      if (data.cards && Array.isArray(data.cards)) {
        setGeneratedDraftCards(data.cards);
        // By default check all draft cards
        const checks: Record<number, boolean> = {};
        data.cards.forEach((_: any, i: number) => {
          checks[i] = true;
        });
        setSelectedDraftIndices(checks);
        setAiMessage(
          `Generated ${data.cards.length} tailored cards for "${aiTopicInput}". Review, edit, or uncheck any card before saving.`
        );
      }
    } catch (e) {
      console.error(e);
      setAiMessage('Failed to connect to AI generator. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Save selected draft cards
  const handleSaveSelectedDrafts = () => {
    let savedCount = 0;
    generatedDraftCards.forEach((card, idx) => {
      if (selectedDraftIndices[idx]) {
        saveCustomFlashcard(card, userId);
        savedCount++;
      }
    });

    setIsAiModalOpen(false);
    setGeneratedDraftCards([]);
    setAiTopicInput('');
    setAiMessage(null);
    refreshDeckAndStats();
  };

  // Save manual custom flashcard
  const handleSaveManualCard = () => {
    if (!customPrompt.trim() || !customExplanation.trim()) return;

    const newCard: Flashcard = {
      id: `fc_manual_${Date.now()}`,
      subject: customSubject,
      topic: customTopic.trim() || 'General Revision',
      examTarget: primaryExam?.code || 'Banking Exams',
      stage: 'Both',
      frontPrompt: customPrompt.trim(),
      backExplanation: customExplanation.trim(),
      mnemonicOrTip: customTip.trim() || undefined,
      sourceReference: 'Student Personal Note',
      tags: [customTopic.trim() || 'Personal'],
      isCustomGenerated: true,
      createdAt: new Date().toISOString(),
    };

    saveCustomFlashcard(newCard, userId);
    setIsCustomCardModalOpen(false);
    setCustomPrompt('');
    setCustomExplanation('');
    setCustomTip('');
    setCustomTopic('');
    refreshDeckAndStats();
  };

  return (
    <AppLayout
      pageTitle="AI Revision Centre & Spaced Repetition"
      pageDescription="Retain critical formulas, reasoning rules, English grammar roots, and banking awareness concepts with scientifically scheduled spaced review."
      breadcrumbs={[{ label: 'Revision Centre' }]}
    >
      <div className="space-y-6">
        {/* Sync / Success Toast */}
        {syncNotice && (
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-2xl text-xs font-semibold flex items-center justify-between gap-2 shadow-2xs animate-in fade-in duration-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{syncNotice}</span>
            </span>
            <button
              onClick={() => setSyncNotice(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1 min-w-[32px] min-h-[32px]"
            >
              ✕
            </button>
          </div>
        )}

        {/* 1. TOP METRICS BAR: SPACED REPETITION INTELLIGENCE */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Due Today */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-semibold">
              <span>Due Today</span>
              <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-2xl font-black text-[#0c1a30] dark:text-white">{stats.cardsDueToday}</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">Scheduled for review</div>
          </div>

          {/* Overdue */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-semibold">
              <span>Overdue</span>
              <AlertCircle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
            </div>
            <div className={`text-2xl font-black ${stats.cardsOverdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}`}>
              {stats.cardsOverdue}
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">Missed scheduled date</div>
          </div>

          {/* Upcoming */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-semibold">
              <span>Upcoming</span>
              <Calendar className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            </div>
            <div className="text-2xl font-black text-[#0c1a30] dark:text-white">{stats.upcomingReviews}</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">Due in +3 to +7 days</div>
          </div>

          {/* Mastered */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-semibold">
              <span>Cards Mastered</span>
              <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">{stats.cardsMastered}</div>
            <div className="text-[10px] text-emerald-800 dark:text-emerald-300 font-medium">≥2 Consecutive Good/Easy</div>
          </div>

          {/* Streak */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-semibold">
              <span>Revision Streak</span>
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            </div>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {stats.revisionStreakDays} <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Days</span>
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">Consistent review habit</div>
          </div>

          {/* Difficult Revisions */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-semibold">
              <span>Difficult Cards</span>
              <RotateCcw className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="text-2xl font-black text-purple-700 dark:text-purple-400">{stats.difficultCardsCount}</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">Next review in +1 day</div>
          </div>
        </div>

        {/* 2. REVISE TODAY & ACTION CONTROL BAR */}
        <div className="bg-gradient-to-r from-[#0c1a30] via-[#132847] to-[#1D4ED8] text-white rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-400/20 text-teal-300 text-[10px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-teal-300" />
                <span>Daily Revision Engine</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Revise Today Session
              </h2>
              <p className="text-xs text-slate-200 max-w-xl">
                Automatically loads overdue cards, cards due today, and previously difficult topics into a focused, timed memory session.
              </p>
            </div>

            {/* Quick Session Launchers */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="bg-slate-800/80 p-1.5 rounded-xl border border-slate-700/80 flex items-center gap-1 text-xs">
                <span className="text-slate-400 text-[11px] px-2 font-medium">Session Duration:</span>
                {[10, 15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setReviseDuration(mins)}
                    className={`px-2.5 py-1 rounded-lg font-semibold text-xs transition-colors cursor-pointer ${
                      reviseDuration === mins
                        ? 'bg-[#1D4ED8] text-white shadow-xs'
                        : 'text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleStartReviseToday}
                className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0c1a30] text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>Start Revise Today ({reviseDuration}m)</span>
              </button>

              <button
                type="button"
                onClick={handleSyncToStudyPlanner}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Sync today's revision queue with the Study Planner"
              >
                <Calendar className="w-3.5 h-3.5 text-blue-300" />
                <span>Sync to Planner</span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300 text-[11px]">
              <HelpCircle className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span>
                <strong>Spaced Intervals:</strong> Difficult = <strong>+1 day</strong> · Good = <strong>+3 days</strong> · Easy = <strong>+7 days</strong>.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAiModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                <span>Generate Cards with AI</span>
              </button>

              <button
                type="button"
                onClick={() => setIsCustomCardModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Flashcard</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3. SUBJECT TABS & TOPIC FILTERS */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-4">
          {/* Subject Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <button
              type="button"
              onClick={() => {
                setSelectedSubject('All');
                setSelectedTopic('All');
              }}
              className={`px-4 py-2 min-h-[36px] rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedSubject === 'All'
                  ? 'bg-[#1D4ED8] text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
              }`}
            >
              All Subjects
            </button>
            {SUBJECTS_LIST.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => {
                  setSelectedSubject(subj);
                  setSelectedTopic('All');
                }}
                className={`px-4 py-2 min-h-[36px] rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedSubject === subj
                    ? 'bg-[#1D4ED8] text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          {/* Secondary Filters: Topic, Stage, Search, View Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {/* Topic Filter */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Filter by Topic:
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Topics ({availableTopics.length})</option>
                {availableTopics.map((top) => (
                  <option key={top} value={top}>
                    {top}
                  </option>
                ))}
              </select>
            </div>

            {/* Stage Filter */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Preparation Stage:
              </label>
              <select
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value as any)}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">Prelims & Mains</option>
                <option value="Prelims">Prelims Focus</option>
                <option value="Mains">Mains Focus</option>
              </select>
            </div>

            {/* Filter Mode */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Card Status:
              </label>
              <select
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value as any)}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Available Cards ({deck.length})</option>
                <option value="due">Due / Overdue for Review</option>
                <option value="difficult">Previously Marked Difficult</option>
                <option value="mastered">Mastered Cards (≥2 Consecutive)</option>
                <option value="bookmarked">Bookmarked Cards ★</option>
              </select>
            </div>

            {/* Search Input */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Search Concept / Rule:
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. Syllogism, CRR, Mudra..."
                  className="w-full min-h-[40px] pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 4. INTERACTIVE FLASHCARD PLAYER */}
        {deck.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 text-center border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Flashcards Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              No flashcards match your current filter parameters. Try clearing filters or use the AI Generator to create tailored cards for this topic!
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSubject('All');
                setSelectedTopic('All');
                setSelectedStage('All');
                setFilterMode('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold text-xs hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : activeCard ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
            {/* Card Header & Controls */}
            <div className="p-4 sm:p-5 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#0c1a30] dark:bg-blue-600 text-white font-bold text-[10px] uppercase tracking-wider">
                  {activeCard.subject}
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {activeCard.topic}
                </span>
                {activeCard.stage && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-medium">
                    {activeCard.stage}
                  </span>
                )}
                {activeProgress?.isMastered && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-1">
                    <Award className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Mastered</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {/* Consecutive Good/Easy Indicator */}
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                  <span>Recall Streak:</span>
                  <strong className="text-slate-800 dark:text-white font-bold">
                    {activeProgress?.consecutiveGoodEasy || 0}/2
                  </strong>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">(to master)</span>
                </div>

                <div className="h-4 w-px bg-slate-300 dark:bg-slate-700" />

                {/* Bookmark Toggle */}
                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  className={`p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                    activeProgress?.isBookmarked
                      ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title={activeProgress?.isBookmarked ? 'Remove Bookmark' : 'Bookmark Card'}
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      activeProgress?.isBookmarked ? 'fill-amber-500 text-amber-500' : ''
                    }`}
                  />
                </button>

                {/* Card Index Counter */}
                <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                  {activeCardIndex + 1} / {deck.length}
                </span>
              </div>
            </div>

            {/* Flashcard Body (Flip View) */}
            <div
              onClick={handleFlip}
              className="p-6 sm:p-12 min-h-[280px] sm:min-h-[340px] flex flex-col justify-between cursor-pointer hover:bg-slate-50/30 dark:hover:bg-slate-800/30 transition-colors select-none group"
            >
              {/* Card Face Label */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span className="flex items-center gap-1 text-blue-700 dark:text-blue-400">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{isFlipped ? 'Back: Answer & Detailed Explanation' : 'Front: Concept, Formula or Rule'}</span>
                </span>
                <span className="text-slate-400 dark:text-slate-500 text-[10px] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  <span>Click anywhere to flip card</span>
                </span>
              </div>

              {/* Main Content Area */}
              <div className="py-6 my-auto text-center max-w-2xl mx-auto space-y-4">
                {!isFlipped ? (
                  // Front Prompt
                  <div className="space-y-3 animate-in fade-in zoom-in-95 duration-150">
                    <h3 className="text-lg sm:text-2xl font-extrabold text-[#0c1a30] dark:text-white leading-snug">
                      {activeCard.frontPrompt}
                    </h3>
                    <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                      Tap card or "Show Answer" below to test your recall.
                    </div>
                  </div>
                ) : (
                  // Back Explanation
                  <div className="space-y-4 text-left animate-in fade-in zoom-in-95 duration-150">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-line font-medium">
                      {activeCard.backExplanation}
                    </div>

                    {activeCard.mnemonicOrTip && (
                      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                        <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 fill-amber-500" />
                        <div>
                          <strong className="block font-bold text-amber-900 dark:text-amber-300 mb-0.5">
                            Memory Aid / Exam Shortcut:
                          </strong>
                          <span>{activeCard.mnemonicOrTip}</span>
                        </div>
                      </div>
                    )}

                    {activeCard.sourceReference && (
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 italic">
                        Source Reference: {activeCard.sourceReference}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Tags and Metadata Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activeCard.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {activeProgress?.nextReviewDueTimestamp && (
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Next Due:{' '}
                    <strong className="text-slate-700 dark:text-slate-200">
                      {new Date(activeProgress.nextReviewDueTimestamp).toLocaleDateString()}
                    </strong>
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Action Control Bar: Show Answer / Rating Buttons */}
            <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Previous / Next Card Navigation */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeCardIndex === 0}
                  onClick={() => {
                    setActiveCardIndex((i) => Math.max(0, i - 1));
                    setIsFlipped(false);
                  }}
                  className="px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  disabled={activeCardIndex >= deck.length - 1}
                  onClick={() => {
                    setActiveCardIndex((i) => Math.min(deck.length - 1, i + 1));
                    setIsFlipped(false);
                  }}
                  className="px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Central Flip / Show Answer CTA */}
              {!isFlipped ? (
                <button
                  type="button"
                  onClick={handleFlip}
                  className="w-full sm:w-auto px-6 py-2.5 min-h-[44px] rounded-2xl bg-[#1D4ED8] hover:bg-blue-600 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Show Answer / Explanation (Space)</span>
                </button>
              ) : (
                // 3 Recall Rating Buttons
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hidden md:inline">
                    Rate Recall:
                  </span>

                  {/* Difficult: +1 day */}
                  <button
                    type="button"
                    onClick={() => handleRateCard('Difficult')}
                    className="flex-1 sm:flex-none px-4 py-2.5 min-h-[44px] rounded-2xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800 font-bold text-xs transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1"
                  >
                    <span>Difficult</span>
                    <span className="text-[10px] text-rose-600 dark:text-rose-400 font-normal">(+1 day)</span>
                  </button>

                  {/* Good: +3 days */}
                  <button
                    type="button"
                    onClick={() => handleRateCard('Good')}
                    className="flex-1 sm:flex-none px-4 py-2.5 min-h-[44px] rounded-2xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 font-bold text-xs transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1"
                  >
                    <span>Good</span>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 font-normal">(+3 days)</span>
                  </button>

                  {/* Easy: +7 days */}
                  <button
                    type="button"
                    onClick={() => handleRateCard('Easy')}
                    className="flex-1 sm:flex-none px-4 py-2.5 min-h-[44px] rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 font-bold text-xs transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1"
                  >
                    <span>Easy</span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-normal">(+7 days)</span>
                  </button>
                </div>
              )}

              {/* Progress Mastery Bar */}
              <div className="w-full sm:w-36 text-right">
                <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Deck Mastered</div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mt-1 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: `${
                        deck.length > 0
                          ? Math.round(
                              (deck.filter((c) => progressMap[c.id]?.isMastered).length /
                                deck.length) *
                                100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* 5. AI FLASHCARD GENERATOR MODAL */}
        {isAiModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-5 sm:p-7 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                    AI Flashcard Generator (Bankora AI)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1 min-w-[36px] min-h-[36px]"
                >
                  ✕
                </button>
              </div>

              {/* Generator Configuration Inputs */}
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Subject:
                    </label>
                    <select
                      value={aiSubjectInput}
                      onChange={(e) => setAiSubjectInput(e.target.value as FlashcardSubject)}
                      className="w-full min-h-[40px] p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    >
                      {SUBJECTS_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Number of Flashcards:
                    </label>
                    <select
                      value={aiCardCount}
                      onChange={(e) => setAiCardCount(Number(e.target.value))}
                      className="w-full min-h-[40px] p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    >
                      <option value={3}>3 Flashcards</option>
                      <option value={5}>5 Flashcards</option>
                      <option value={8}>8 Flashcards</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Topic or Concept:
                  </label>
                  <input
                    type="text"
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    placeholder="e.g. Only a Few Syllogisms, Quadratic Sign Rules, Prompt Corrective Action..."
                    className="w-full min-h-[40px] p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <button
                  type="button"
                  disabled={isGenerating || !aiTopicInput.trim()}
                  onClick={handleGenerateAiFlashcards}
                  className="w-full py-2.5 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-blue-600 disabled:opacity-50 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {isGenerating ? (
                    <>
                      <RotateCcw className="w-4 h-4 animate-spin" />
                      <span>Generating with Gemini AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Draft Flashcards</span>
                    </>
                  )}
                </button>
              </div>

              {/* Status Notice */}
              {aiMessage && (
                <div className="p-3 bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 rounded-xl text-xs">
                  {aiMessage}
                </div>
              )}

              {/* Draft Cards Review List */}
              {generatedDraftCards.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-800 dark:text-white">
                      Generated Flashcards ({generatedDraftCards.length})
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                      Check the cards you want to save to your deck.
                    </span>
                  </div>

                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {generatedDraftCards.map((draft, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border transition-all text-xs space-y-2 ${
                          selectedDraftIndices[idx]
                            ? 'bg-blue-50/40 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 opacity-60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2 font-bold text-slate-800 dark:text-white cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!selectedDraftIndices[idx]}
                              onChange={(e) =>
                                setSelectedDraftIndices((prev) => ({
                                  ...prev,
                                  [idx]: e.target.checked,
                                }))
                              }
                              className="mt-0.5 rounded text-blue-600"
                            />
                            <span>{draft.frontPrompt}</span>
                          </label>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-mono">
                            #{idx + 1}
                          </span>
                        </div>

                        <div className="text-slate-600 dark:text-slate-300 pl-6 leading-relaxed">
                          {draft.backExplanation}
                        </div>

                        {draft.mnemonicOrTip && (
                          <div className="text-[11px] text-amber-800 dark:text-amber-300 pl-6 italic">
                            Tip: {draft.mnemonicOrTip}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setGeneratedDraftCards([])}
                      className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Discard Drafts
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveSelectedDrafts}
                      className="px-5 py-2 min-h-[40px] rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Selected Cards to My Deck</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6. MANUAL CUSTOM CARD CREATOR MODAL */}
        {isCustomCardModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                    Create Personal Flashcard
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCustomCardModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1 min-w-[36px] min-h-[36px]"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Subject:
                    </label>
                    <select
                      value={customSubject}
                      onChange={(e) => setCustomSubject(e.target.value as FlashcardSubject)}
                      className="w-full min-h-[40px] p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    >
                      {SUBJECTS_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Topic Name:
                    </label>
                    <input
                      type="text"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="e.g. Syllogisms, DICGC rules..."
                      className="w-full min-h-[40px] p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Front Prompt (Question, Formula, or Rule):
                  </label>
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    rows={2}
                    placeholder="Enter question, concept, or prompt..."
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs font-normal focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Back Explanation (Answer or Derivation):
                  </label>
                  <textarea
                    value={customExplanation}
                    onChange={(e) => setCustomExplanation(e.target.value)}
                    rows={3}
                    placeholder="Enter step-by-step answer or explanation..."
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs font-normal focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Memory Aid / Mnemonic (Optional):
                  </label>
                  <input
                    type="text"
                    value={customTip}
                    onChange={(e) => setCustomTip(e.target.value)}
                    placeholder="e.g. Remember to check proximal subject..."
                    className="w-full min-h-[40px] p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCustomCardModalOpen(false)}
                  className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveManualCard}
                  disabled={!customPrompt.trim() || !customExplanation.trim()}
                  className="px-5 py-2 min-h-[40px] rounded-xl bg-[#1D4ED8] hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Flashcard</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
