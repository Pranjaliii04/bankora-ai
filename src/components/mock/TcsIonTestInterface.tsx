/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveTestSession,
  PracticeQuestion,
} from '../../types/practice.ts';
import { ThemeToggle } from '../common/ThemeToggle.tsx';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FileText,
  Grid,
  HelpCircle,
  Info,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';

interface TcsIonTestInterfaceProps {
  session: ActiveTestSession;
  currentQIndex: number;
  userAnswers: Record<string, number>;
  markedForReview: Record<string, boolean>;
  visitedQuestions: Record<string, boolean>;
  remainingSeconds: number;
  timerAlert: 'normal' | 'warning' | 'urgent';
  isPaused: boolean;
  candidateName: string;
  onSelectOption: (optionIndex: number) => void;
  onClearResponse: () => void;
  onToggleMarkForReview: () => void;
  onGoToQuestion: (index: number) => void;
  onTogglePause: () => void;
  onOpenSubmitModal: () => void;
}

export const TcsIonTestInterface: React.FC<TcsIonTestInterfaceProps> = ({
  session,
  currentQIndex,
  userAnswers,
  markedForReview,
  visitedQuestions,
  remainingSeconds,
  timerAlert,
  isPaused,
  candidateName,
  onSelectOption,
  onClearResponse,
  onToggleMarkForReview,
  onGoToQuestion,
  onTogglePause,
  onOpenSubmitModal,
}) => {
  const [isPaletteDrawerOpen, setIsPaletteDrawerOpen] = useState(false);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [showQuestionPaperModal, setShowQuestionPaperModal] = useState(false);
  const [mobilePassageExpanded, setMobilePassageExpanded] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  // TCS iON Scroll Lock refs (wheel scrolling disabled — side buttons control scroll)
  const questionScrollRef = useRef<HTMLDivElement | null>(null);
  const paletteScrollRef = useRef<HTMLDivElement | null>(null);
  const [qScrollState, setQScrollState] = useState({
    canUp: false,
    canDown: false,
    progress: 0,
  });
  const [pScrollState, setPScrollState] = useState({
    canUp: false,
    canDown: false,
  });

  const currentQuestion: PracticeQuestion | undefined =
    session.questions[currentQIndex];

  // Mark body active so floating FeedbackWidget stays clear of bottom controls
  useEffect(() => {
    document.body.classList.add('bankora-exam-active');
    return () => {
      document.body.classList.remove('bankora-exam-active');
    };
  }, []);

  // Lock background page scroll while in single-question full screen mode
  useEffect(() => {
    if (!isFullScreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullScreen]);

  // Sync Escape key & native browser fullscreen exits
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement && isFullScreen) {
        // Keep focus fullscreen if triggered in iframe fallback, only exit when native fs exits
        setIsFullScreen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullScreen]);

  const handleToggleFullScreen = useCallback(async () => {
    const next = !isFullScreen;
    setIsFullScreen(next);
    try {
      if (next && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Gracefully fall back to CSS fixed inset-0 full screen inside iframes
    }
  }, [isFullScreen]);

  const updateQuestionScrollState = useCallback(() => {
    const el = questionScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    setQScrollState({
      canUp: el.scrollTop > 4,
      canDown: el.scrollTop < maxScroll - 4,
      progress: maxScroll > 0 ? Math.min(1, el.scrollTop / maxScroll) : 0,
    });
  }, []);

  const updatePaletteScrollState = useCallback(() => {
    const el = paletteScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    setPScrollState({
      canUp: el.scrollTop > 4,
      canDown: el.scrollTop < maxScroll - 4,
    });
  }, []);

  // Block mouse-wheel / trackpad scrolling strictly (real TCS iON rule)
  useEffect(() => {
    const qEl = questionScrollRef.current;
    const blockWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    if (qEl) {
      qEl.addEventListener('wheel', blockWheel, { passive: false });
    }
    return () => {
      if (qEl) {
        qEl.removeEventListener('wheel', blockWheel);
      }
    };
  }, [isPaused, isFullScreen, currentQIndex]);

  useEffect(() => {
    const pEl = paletteScrollRef.current;
    const blockWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    if (pEl) {
      pEl.addEventListener('wheel', blockWheel, { passive: false });
    }
    return () => {
      if (pEl) {
        pEl.removeEventListener('wheel', blockWheel);
      }
    };
  }, [isFullScreen, isPaletteDrawerOpen, session.questions.length]);

  // Reset question scroll to top on question switch and measure overflow
  useEffect(() => {
    const el = questionScrollRef.current;
    if (el) {
      el.scrollTop = 0;
    }
    const raf = requestAnimationFrame(() => {
      updateQuestionScrollState();
      updatePaletteScrollState();
    });
    return () => cancelAnimationFrame(raf);
  }, [currentQIndex, mobilePassageExpanded, isFullScreen, updateQuestionScrollState, updatePaletteScrollState]);

  // Keep scroll button states synced on viewport resize
  useEffect(() => {
    const handleResize = () => {
      updateQuestionScrollState();
      updatePaletteScrollState();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [updateQuestionScrollState, updatePaletteScrollState]);

  const scrollQuestionBy = (direction: 'up' | 'down') => {
    const el = questionScrollRef.current;
    if (!el) return;
    const step = Math.max(180, Math.round(el.clientHeight * 0.65));
    const target =
      direction === 'down'
        ? Math.min(el.scrollHeight - el.clientHeight, el.scrollTop + step)
        : Math.max(0, el.scrollTop - step);
    el.scrollTo({ top: target, behavior: 'smooth' });
    setTimeout(updateQuestionScrollState, 180);
    setTimeout(updateQuestionScrollState, 420);
  };

  const scrollPaletteBy = (direction: 'up' | 'down') => {
    const el = paletteScrollRef.current;
    if (!el) return;
    const step = Math.max(160, Math.round(el.clientHeight * 0.7));
    const target =
      direction === 'down'
        ? Math.min(el.scrollHeight - el.clientHeight, el.scrollTop + step)
        : Math.max(0, el.scrollTop - step);
    el.scrollTo({ top: target, behavior: 'smooth' });
    setTimeout(updatePaletteScrollState, 180);
    setTimeout(updatePaletteScrollState, 420);
  };

  const formatTime = (sec: number): string => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins
        .toString()
        .padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Derive section tabs and starting question indices
  const sectionTabs = useMemo(() => {
    const map = new Map<string, number>();
    session.questions.forEach((q, idx) => {
      const secName =
        q.sectionName ||
        (session.subject === 'quant'
          ? 'Quantitative Aptitude'
          : session.subject === 'reasoning'
          ? 'Reasoning Ability'
          : session.subject === 'english'
          ? 'English Language'
          : 'General Section');
      if (!map.has(secName)) {
        map.set(secName, idx);
      }
    });
    return Array.from(map.entries()).map(([name, startIdx]) => ({
      name,
      startIdx,
      count: session.questions.filter(
        (q) =>
          (q.sectionName ||
            (session.subject === 'quant'
              ? 'Quantitative Aptitude'
              : session.subject === 'reasoning'
              ? 'Reasoning Ability'
              : session.subject === 'english'
              ? 'English Language'
              : 'General Section')) === name
      ).length,
    }));
  }, [session.questions, session.subject]);

  const currentSectionName =
    currentQuestion?.sectionName || sectionTabs[0]?.name || 'General Section';

  // Compute authentic 5 TCS iON palette states
  const paletteCounts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let markedOnly = 0;
    let answeredAndMarked = 0;

    session.questions.forEach((q) => {
      const hasAns = typeof userAnswers[q.id] === 'number';
      const isMarked = Boolean(markedForReview[q.id]);
      const isVisited = Boolean(visitedQuestions[q.id]);

      if (hasAns && isMarked) answeredAndMarked++;
      else if (hasAns) answered++;
      else if (isMarked) markedOnly++;
      else if (isVisited) notAnswered++;
      else notVisited++;
    });

    return {
      answered,
      notAnswered,
      notVisited,
      markedOnly,
      answeredAndMarked,
    };
  }, [session.questions, userAnswers, markedForReview, visitedQuestions]);

  if (!currentQuestion) return null;

  const isCurrentAnswered = typeof userAnswers[currentQuestion.id] === 'number';
  const isCurrentMarked = Boolean(markedForReview[currentQuestion.id]);
  const isProgressiveHardTier = currentQIndex >= 10;

  const handleMarkAndNext = () => {
    if (!isCurrentMarked) {
      onToggleMarkForReview();
    }
    if (currentQIndex < session.questions.length - 1) {
      onGoToQuestion(currentQIndex + 1);
    }
  };

  const renderPaletteGrid = (closeDrawerOnPick?: boolean) => (
    <div className="space-y-4">
      {/* 5-State Legend (TCS iON Color Code) */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/70 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-t-lg bg-[#2e7d32] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
            {paletteCounts.answered}
          </span>
          <span className="leading-tight">Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-b-lg bg-[#d32f2f] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
            {paletteCounts.notAnswered}
          </span>
          <span className="leading-tight">Not Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums border border-slate-300 dark:border-slate-600">
            {paletteCounts.notVisited}
          </span>
          <span className="leading-tight">Not Visited</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#6a1b9a] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
            {paletteCounts.markedOnly}
          </span>
          <span className="leading-tight">Marked</span>
        </div>
        <div className="col-span-2 flex items-center gap-2 pt-0.5">
          <span className="relative w-6 h-6 rounded-full bg-[#6a1b9a] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
            {paletteCounts.answeredAndMarked}
            <span className="w-2 h-2 rounded-full bg-[#4caf50] border border-white absolute -bottom-0.5 -right-0.5" />
          </span>
          <span className="leading-tight">
            Answered &amp; Marked (Considered for Evaluation)
          </span>
        </div>
      </div>

      {/* Section Heading */}
      <div className="px-3 py-2 rounded-lg bg-[#38598b] text-white text-xs font-bold flex items-center justify-between">
        <span>Choose a Question</span>
        <span className="font-mono text-[11px] opacity-90">
          {session.questions.length} Qs
        </span>
      </div>

      {/* Palette Buttons Grid — Mouse wheel locked; side arrows scroll */}
      <div className="flex items-stretch gap-1.5">
        <div
          ref={closeDrawerOnPick ? undefined : paletteScrollRef}
          onScroll={closeDrawerOnPick ? undefined : updatePaletteScrollState}
          className={`flex-1 grid grid-cols-5 gap-2 pr-0.5 py-1 ${
            closeDrawerOnPick
              ? 'max-h-[420px] overflow-y-auto'
              : 'max-h-[380px] overflow-hidden'
          }`}
        >
          {session.questions.map((q, idx) => {
            const hasAns = typeof userAnswers[q.id] === 'number';
            const isMarked = Boolean(markedForReview[q.id]);
            const isVisited = Boolean(visitedQuestions[q.id]);
            const isCurrent = idx === currentQIndex;

            let stateClasses =
              'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 rounded-lg';
            if (hasAns && isMarked) {
              stateClasses =
                'bg-[#6a1b9a] text-white border-[#4a148c] rounded-full';
            } else if (hasAns) {
              stateClasses =
                'bg-[#2e7d32] text-white border-[#1b5e20] rounded-t-xl rounded-b-sm';
            } else if (isMarked) {
              stateClasses =
                'bg-[#6a1b9a] text-white border-[#4a148c] rounded-full';
            } else if (isVisited) {
              stateClasses =
                'bg-[#d32f2f] text-white border-[#b71c1c] rounded-t-sm rounded-b-xl';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  onGoToQuestion(idx);
                  if (closeDrawerOnPick) setIsPaletteDrawerOpen(false);
                }}
                className={`h-10 min-w-[38px] border font-mono text-xs font-bold flex items-center justify-center relative cursor-pointer transition-transform active:scale-95 tabular-nums ${stateClasses} ${
                  isCurrent
                    ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900'
                    : ''
                }`}
                aria-label={`Question ${idx + 1}`}
              >
                <span>{idx + 1}</span>
                {hasAns && isMarked && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4caf50] border border-white absolute -bottom-0.5 -right-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Side Up/Down buttons for Desktop Palette scrolling */}
        {!closeDrawerOnPick && (
          <div className="flex flex-col justify-between items-center py-1 shrink-0 gap-1">
            <button
              type="button"
              onClick={() => scrollPaletteBy('up')}
              disabled={!pScrollState.canUp}
              title="Scroll Palette Up"
              aria-label="Scroll question palette up"
              className="w-8 h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-[#1c2d4d] dark:text-slate-200 flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed shadow-2xs"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <div className="w-1 flex-1 rounded-full bg-slate-200 dark:bg-slate-700/70" />
            <button
              type="button"
              onClick={() => scrollPaletteBy('down')}
              disabled={!pScrollState.canDown}
              title="Scroll Palette Down"
              aria-label="Scroll question palette down"
              className="w-8 h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-[#1c2d4d] dark:text-slate-200 flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed shadow-2xs"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={
        isFullScreen
          ? 'fixed inset-0 z-[100] w-screen h-screen rounded-none border-0 bg-white dark:bg-slate-950 flex flex-col overflow-hidden'
          : 'rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-md flex flex-col relative'
      }
    >
      {/* ============================================================ */}
      {/* 1. AUTHENTIC TCS iON TOP EXAM BAR */}
      {/* ============================================================ */}
      <div className="bg-[#1c2d4d] dark:bg-slate-900 text-white px-3.5 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#38598b] flex items-center justify-center font-black text-xs tracking-tight shrink-0">
            iON
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-white truncate">
              {session.testTitle}
            </div>
            <div className="text-[11px] text-slate-300 flex items-center gap-1.5 flex-wrap">
              <span>{session.stage.toUpperCase()} CBT Mode</span>
              <span>·</span>
              <span
                className={
                  isProgressiveHardTier ? 'text-amber-300 font-semibold' : 'text-teal-300'
                }
              >
                {isProgressiveHardTier
                  ? 'Q11+ Difficult Phase'
                  : 'Q1–10 Warm-Up / Moderate Phase'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap justify-end">
          <button
            type="button"
            onClick={() => setShowQuestionPaperModal(true)}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-sky-300" />
            <span>Question Paper</span>
          </button>
          <button
            type="button"
            onClick={() => setShowInstructionsModal(true)}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-teal-300" />
            <span>Instructions</span>
          </button>

          {/* Single-Question Full Screen Toggle */}
          <button
            type="button"
            onClick={handleToggleFullScreen}
            title={isFullScreen ? 'Exit Full Screen (Esc)' : 'Full Screen Single Question'}
            aria-label={isFullScreen ? 'Exit full screen' : 'Full screen single question'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
              isFullScreen
                ? 'bg-blue-600 hover:bg-blue-500 border-blue-400 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-sky-200'
            }`}
          >
            {isFullScreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {isFullScreen ? 'Exit Full' : 'Full Screen'}
            </span>
          </button>

          {/* Palette Drawer Button while in Full Screen */}
          {isFullScreen && (
            <button
              type="button"
              onClick={() => setIsPaletteDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#38598b] hover:bg-[#446ba6] border border-blue-400/30 text-[11px] font-semibold text-white cursor-pointer"
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Palette</span>
            </button>
          )}

          {/* Pause / Resume Button */}
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume test' : 'Pause test'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
              isPaused
                ? 'bg-amber-500 hover:bg-amber-400 border-amber-300 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 border-amber-400/60 text-amber-300'
            }`}
          >
            {isPaused ? (
              <Play className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Pause className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          <ThemeToggle variant="compact" />

          {/* Persistent TCS iON Countdown */}
          <div
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 border tabular-nums ${
              isPaused
                ? 'bg-amber-950 border-amber-400 text-amber-200'
                : timerAlert === 'urgent'
                ? 'bg-rose-950 border-rose-500 text-rose-200'
                : timerAlert === 'warning'
                ? 'bg-amber-950 border-amber-500 text-amber-200'
                : 'bg-slate-800 border-slate-700 text-teal-300'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(remainingSeconds)}</span>
            {isPaused && <span className="text-[10px] uppercase hidden sm:inline">Paused</span>}
          </div>

          <button
            type="button"
            onClick={onOpenSubmitModal}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
          >
            Submit
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. SECTION TABS BAR */}
      {/* ============================================================ */}
      <div className="bg-[#f1f5f9] dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-5 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1 shrink-0">
            Sections:
          </span>
          {sectionTabs.map((sec) => {
            const active = sec.name === currentSectionName;
            return (
              <button
                key={sec.name}
                type="button"
                onClick={() => onGoToQuestion(sec.startIdx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#2962ff] text-white border-[#1e40af]'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {sec.name} ({sec.count})
              </button>
            );
          })}
        </div>

        {/* Mobile Palette & Paper Buttons */}
        <div className="flex lg:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowInstructionsModal(true)}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            aria-label="Exam Instructions"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPaletteDrawerOpen(true)}
            className="px-2.5 py-1.5 rounded-lg bg-[#38598b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              {currentQIndex + 1}/{session.questions.length}
            </span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. QUESTION TYPE & MARKING SUB-RIBBON */}
      {/* ============================================================ */}
      <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-bold text-[#0c1a30] dark:text-slate-100">
          <span>
            Question No. {currentQIndex + 1} of {session.questions.length}
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-600 dark:text-slate-400 font-semibold">
            {currentQuestion.topicName}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-[11px] font-semibold flex-wrap">
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <span>Wheel Locked · Use Side Scroll</span>
          </span>
          <span
            className={`px-2 py-0.5 rounded border ${
              currentQuestion.difficulty === 'Difficult'
                ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border-purple-200 dark:border-purple-800'
                : currentQuestion.difficulty === 'Moderate'
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-800'
                : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
            }`}
          >
            {currentQuestion.difficulty}
          </span>
          <span className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
            +{session.markingScheme.correctMark.toFixed(2)}
          </span>
          <span className="font-mono text-rose-600 dark:text-rose-400 tabular-nums">
            -{session.markingScheme.negativeMark.toFixed(2)}
          </span>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 4. MAIN TCS iON SPLIT BODY (LEFT CANVAS + RIGHT PALETTE) */}
      {/* ============================================================ */}
      <div
        className={`relative flex-1 min-h-0 ${
          isFullScreen
            ? 'grid grid-cols-1 h-full'
            : 'grid grid-cols-1 lg:grid-cols-4 h-[560px] sm:h-[600px]'
        }`}
      >
        {/* LEFT QUESTION CANVAS (Full width in Single-Question Full Screen; 3 cols normally) */}
        <div
          className={`${
            isFullScreen ? 'col-span-1 border-r-0' : 'lg:col-span-3 border-r border-slate-200 dark:border-slate-800'
          } flex flex-col min-h-0 h-full bg-white dark:bg-slate-950`}
        >
          {/* SCROLL-LOCKED QUESTION VIEWPORT + TCS iON SIDE SCROLL BUTTON RAIL */}
          <div className="flex flex-1 min-h-0 overflow-hidden relative">
            <div
              ref={questionScrollRef}
              onScroll={updateQuestionScrollState}
              className={`flex-1 min-h-0 overflow-hidden p-4 sm:p-6 space-y-5 ${
                isFullScreen ? 'max-w-5xl w-full mx-auto sm:p-8' : ''
              }`}
            >
            {/* Optional Split / Collapsible Passage or Caselet Context */}
            {currentQuestion.passageContext && (
              <div className="rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/50 dark:bg-blue-950/30 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMobilePassageExpanded((prev) => !prev)}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-blue-900 dark:text-blue-200 bg-blue-100/60 dark:bg-blue-900/40 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 uppercase tracking-wider">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Directions / Passage / Puzzle Context</span>
                  </span>
                  {mobilePassageExpanded ? (
                    <ChevronUp className="w-4 h-4 lg:hidden" />
                  ) : (
                    <ChevronDown className="w-4 h-4 lg:hidden" />
                  )}
                </button>
                <div
                  className={`p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line ${
                    mobilePassageExpanded ? 'block' : 'hidden lg:block'
                  }`}
                >
                  {currentQuestion.passageContext}
                </div>
              </div>
            )}

            {/* Question Statement Box */}
            <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm sm:text-base font-semibold text-[#0c1a30] dark:text-slate-100 leading-relaxed whitespace-pre-line">
              {currentQuestion.questionText}
            </div>

            {/* 4 Radio Options (Mobile-first >=48px tap targets) */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, optIdx) => {
                const isSelected = userAnswers[currentQuestion.id] === optIdx;
                const optionLetter = String.fromCharCode(65 + optIdx);

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => onSelectOption(optIdx)}
                    className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-[#2962ff] bg-blue-50/80 dark:bg-blue-950/50 text-[#0c1a30] dark:text-white ring-2 ring-[#2962ff]/25'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'border-[#2962ff] bg-[#2962ff]'
                            : 'border-slate-400 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </span>
                      <span className="font-bold text-slate-500 dark:text-slate-400 font-mono text-xs">
                        ({optionLetter})
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-[#2962ff] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
            </div>

            {/* AUTHENTIC TCS iON SIDE SCROLL RAIL (ONLY way to scroll the question) */}
            <div className="w-11 sm:w-12 shrink-0 bg-slate-100 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col items-center justify-between py-2.5 gap-2 select-none">
              <button
                type="button"
                onClick={() => scrollQuestionBy('up')}
                disabled={!qScrollState.canUp}
                title="Scroll Up (TCS Side Button)"
                aria-label="Scroll question up"
                className="w-9 h-11 rounded-lg bg-[#2962ff] hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white disabled:text-slate-500 dark:disabled:text-slate-400 flex flex-col items-center justify-center cursor-pointer disabled:cursor-not-allowed shadow-xs transition-colors active:scale-95"
              >
                <ChevronUp className="w-5 h-5" />
                <span className="text-[8px] font-bold uppercase leading-none">Up</span>
              </button>

              {/* Visual Track Position Indicator */}
              <div className="relative flex-1 w-2 rounded-full bg-slate-300/80 dark:bg-slate-700 overflow-hidden my-1">
                <div
                  className="absolute left-0 right-0 rounded-full bg-[#2962ff] transition-all duration-150"
                  style={{
                    height: qScrollState.canUp || qScrollState.canDown ? '30%' : '100%',
                    top:
                      qScrollState.canUp || qScrollState.canDown
                        ? `${Math.round(qScrollState.progress * 70)}%`
                        : '0%',
                  }}
                />
              </div>

              <button
                type="button"
                onClick={() => scrollQuestionBy('down')}
                disabled={!qScrollState.canDown}
                title="Scroll Down (TCS Side Button)"
                aria-label="Scroll question down"
                className="w-9 h-11 rounded-lg bg-[#2962ff] hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white disabled:text-slate-500 dark:disabled:text-slate-400 flex flex-col items-center justify-center cursor-pointer disabled:cursor-not-allowed shadow-xs transition-colors active:scale-95"
              >
                <span className="text-[8px] font-bold uppercase leading-none">Dn</span>
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* BOTTOM ACTION BAR (TCS iON Buttons — Responsive Desktop & Phone Thumb Zone) */}
          <div className="sticky bottom-0 z-10 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-3 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 pb-safe shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleMarkAndNext}
                className={`min-h-[42px] px-3 sm:px-4 py-2 rounded-lg border text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors ${
                  isCurrentMarked
                    ? 'bg-purple-700 text-white border-purple-800'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Mark for Review &amp; Next</span>
                <span className="sm:hidden">Mark &amp; Next</span>
              </button>

              <button
                type="button"
                onClick={onClearResponse}
                disabled={!isCurrentAnswered}
                className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear Response</span>
                <span className="sm:hidden">Clear</span>
              </button>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => onGoToQuestion(currentQIndex - 1)}
                disabled={currentQIndex === 0}
                className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Previous</span>
              </button>

              {currentQIndex < session.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => onGoToQuestion(currentQIndex + 1)}
                  className="min-h-[42px] px-4 sm:px-5 py-2 rounded-lg bg-[#2962ff] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1 shadow-xs"
                >
                  <span>Save &amp; Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenSubmitModal}
                  className="min-h-[42px] px-4 sm:px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer shadow-xs"
                >
                  Submit Test
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT DESKTOP CANDIDATE + TCS iON PALETTE PANEL (Hidden in Single-Question Full Screen) */}
        {!isFullScreen && (
          <aside className="hidden lg:flex flex-col justify-between bg-[#e5f1fb]/50 dark:bg-slate-900 p-4 space-y-4 overflow-hidden">
            <div className="space-y-4 min-h-0 flex-1 flex flex-col">
              {/* Candidate Info Box */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0">
                <div className="w-10 h-10 rounded-xl bg-[#1c2d4d] text-white flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0c1a30] dark:text-white truncate">
                    {candidateName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {session.sourcePaperTitle
                      ? 'Full / Memory-Based Mock'
                      : 'Sectional Speed Mode'}
                  </div>
                </div>
              </div>

              {renderPaletteGrid(false)}
            </div>

            <button
              type="button"
              onClick={onOpenSubmitModal}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer shrink-0"
            >
              Submit Test Now
            </button>
          </aside>
        )}

        {/* PAUSED EXAM PRIVACY OVERLAY (Hides Question & Options While Timer Is Frozen) */}
        {isPaused && (
          <div className="absolute inset-0 z-30 bg-[#0c1a30]/95 backdrop-blur-md flex items-center justify-center p-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-2xl text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto border border-amber-200 dark:border-amber-800">
                <Pause className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-[#0c1a30] dark:text-white">
                  Test Paused
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Your timer is safely frozen and the question is hidden. Click Resume when you are ready to continue.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-lg font-extrabold text-[#1D4ED8] dark:text-teal-300 tabular-nums">
                <Clock className="w-4 h-4" />
                <span>{formatTime(remainingSeconds)}</span>
                <span className="text-[11px] font-sans font-semibold text-slate-500 dark:text-slate-400">
                  remaining
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900">
                  <div className="font-mono font-bold text-base text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {paletteCounts.answered + paletteCounts.answeredAndMarked}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">Answered</div>
                </div>
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900">
                  <div className="font-mono font-bold text-base text-rose-700 dark:text-rose-300 tabular-nums">
                    {paletteCounts.notAnswered + paletteCounts.notVisited}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">Left</div>
                </div>
                <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-900">
                  <div className="font-mono font-bold text-base text-purple-700 dark:text-purple-300 tabular-nums">
                    {paletteCounts.markedOnly + paletteCounts.answeredAndMarked}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">Marked</div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="w-full sm:flex-1 py-3 px-4 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume Test</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSubmitModal}
                  className="w-full sm:w-auto py-3 px-4 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Submit Test
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* MOBILE & FULLSCREEN PALETTE SLIDE-OVER DRAWER */}
      {/* ============================================================ */}
      {isPaletteDrawerOpen && (
        <div className={`fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex justify-end ${isFullScreen ? '' : 'lg:hidden'}`}>
          <div className="w-full max-w-xs bg-white dark:bg-slate-950 h-full p-4 overflow-y-auto flex flex-col justify-between space-y-4 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-bold text-[#0c1a30] dark:text-white">
                    Question Palette
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPaletteDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Close palette"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {renderPaletteGrid(true)}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsPaletteDrawerOpen(false);
                onOpenSubmitModal();
              }}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Submit Test Now
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* QUESTION PAPER OVERVIEW MODAL */}
      {/* ============================================================ */}
      {showQuestionPaperModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[115] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#1c2d4d] text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">
                Full Question Paper View ({session.questions.length} Questions)
              </h3>
              <button
                type="button"
                onClick={() => setShowQuestionPaperModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3">
              {session.questions.map((q, idx) => (
                <div
                  key={q.id}
                  onClick={() => {
                    onGoToQuestion(idx);
                    setShowQuestionPaperModal(false);
                  }}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-blue-400 cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    <span>
                      Q{idx + 1} · {q.sectionName || q.topicName}
                    </span>
                    <span>{q.difficulty}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#0c1a30] dark:text-slate-100 line-clamp-2">
                    {q.questionText}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* INSTRUCTIONS MODAL */}
      {/* ============================================================ */}
      {showInstructionsModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[115] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                TCS iON CBT Examination Instructions
              </h3>
              <button
                type="button"
                onClick={() => setShowInstructionsModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer text-slate-500"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 list-disc pl-5 leading-relaxed">
              <li>
                <strong>Progressive Calibration:</strong> First 10 questions (Q1–Q10) test Easy-to-Moderate speed accuracy; Q11 onwards escalate to Difficult exam puzzles &amp; DI.
              </li>
              <li>
                <strong>Marking Rules:</strong> +{session.markingScheme.correctMark.toFixed(2)} marks for each correct answer; -{session.markingScheme.negativeMark.toFixed(2)} penalty for wrong responses.
              </li>
              <li>
                <strong>Answered &amp; Marked for Review (Purple + Green dot):</strong> Automatically considered for final evaluation unless cleared.
              </li>
              <li>
                <strong>Cutoff Gap Report:</strong> After submission, compare your score against State &amp; Category cutoffs across all Indian states.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowInstructionsModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#2962ff] text-white text-xs font-bold cursor-pointer"
            >
              Back to Exam
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
