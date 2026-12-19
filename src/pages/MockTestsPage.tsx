/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { SectionalTestEngine } from '../components/mock/SectionalTestEngine.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { getSectionalTestHistory } from '../utils/practiceStorage.ts';
import { SectionalTestAttempt } from '../types/practice.ts';
import { SmartMockAnalysisView } from '../components/mock/SmartMockAnalysisView.tsx';
import { StateCutoffAnalyzer } from '../components/mock/StateCutoffAnalyzer.tsx';
import { MEMORY_BASED_2025_PAPERS } from '../data/memoryBasedMockBank.ts';
import {
  FULL_LENGTH_MOCK_BLUEPRINTS,
  FullLengthMockBlueprint,
  FullMockCategory,
} from '../data/fullLengthMocksData.ts';
import {
  Timer,
  Play,
  Clock,
  Layers,
  BarChart2,
  Sparkles,
  MapPin,
  X,
  FileText,
} from 'lucide-react';

export const MockTestsPage: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const { selectedExam } = useNavigation();
  const [activeTab, setActiveTab] = useState<
    'sectional' | 'full-mocks' | 'cutoffs' | 'history-analysis'
  >('full-mocks');
  const [mockCategoryFilter, setMockCategoryFilter] = useState<'All' | FullMockCategory>('All');
  const [activeModalTest, setActiveModalTest] = useState<FullLengthMockBlueprint | null>(null);
  const [historyList, setHistoryList] = useState<SectionalTestAttempt[]>([]);
  const [selectedAttemptForAnalysis, setSelectedAttemptForAnalysis] =
    useState<SectionalTestAttempt | null>(null);
  const [launchMemoryPaperId, setLaunchMemoryPaperId] = useState<string | null>(() => {
    try {
      const stored = sessionStorage.getItem('bankora_launch_memory_paper_id');
      if (stored) {
        sessionStorage.removeItem('bankora_launch_memory_paper_id');
        return stored;
      }
    } catch {
      // Ignore storage error
    }
    return null;
  });
  const [launchFullMockId, setLaunchFullMockId] = useState<string | null>(null);

  // Load history whenever tab is opened or component mounts
  React.useEffect(() => {
    setHistoryList(getSectionalTestHistory(userId));
  }, [userId, activeTab]);

  // If a memory-based launch request came from PreviousPapersPage, open simulator tab immediately
  React.useEffect(() => {
    if (launchMemoryPaperId) {
      setActiveTab('sectional');
    }
  }, [launchMemoryPaperId]);

  const filteredFullMocks = React.useMemo(() => {
    if (mockCategoryFilter === 'All') return FULL_LENGTH_MOCK_BLUEPRINTS;
    return FULL_LENGTH_MOCK_BLUEPRINTS.filter((m) => m.category === mockCategoryFilter);
  }, [mockCategoryFilter]);

  const handleLaunchMemoryPaper = (paperId: string) => {
    setLaunchFullMockId(null);
    setLaunchMemoryPaperId(paperId);
    setSelectedAttemptForAnalysis(null);
    setActiveTab('sectional');
  };

  const handleLaunchFullMock = (fullMockId: string) => {
    setLaunchMemoryPaperId(null);
    setLaunchFullMockId(fullMockId);
    setSelectedAttemptForAnalysis(null);
    setActiveTab('sectional');
  };

  return (
    <AppLayout
      pageTitle="TCS iON Timed Tests &amp; Memory-Based Mocks"
      pageDescription="Authentic TCS iON mock simulator with progressive difficulty (Q1–Q10 Easy/Moderate, Q11+ Difficult), last-year 2025 memory papers, and all-India state cutoff gap analysis."
      breadcrumbs={[{ label: 'Mock Tests' }]}
    >
      <div className="space-y-8">
        {/* Top View Toggle */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1 rounded-md">
              <Timer className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
              <span>TCS iON Progressive Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0c1a30] dark:text-white">
              Bank Exam Mock Tests &amp; State Cutoff Analyzer
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl">
              Targeting <strong className="text-slate-800 dark:text-white">{selectedExam.name}</strong>. First 10 questions build speed (Easy/Moderate), then Q11+ scale to Difficult exam sets with post-test State Cutoff gap verdicts.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="inline-flex flex-wrap p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold self-start xl:self-auto gap-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('full-mocks');
                setSelectedAttemptForAnalysis(null);
              }}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'full-mocks'
                  ? 'bg-[#1D4ED8] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Full-Length Mocks ({FULL_LENGTH_MOCK_BLUEPRINTS.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('sectional');
                setSelectedAttemptForAnalysis(null);
              }}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'sectional'
                  ? 'bg-[#1D4ED8] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Sectional / CBT Simulator</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('cutoffs');
                setSelectedAttemptForAnalysis(null);
              }}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'cutoffs'
                  ? 'bg-[#1D4ED8] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>State Cutoffs</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('history-analysis');
                if (historyList.length > 0 && !selectedAttemptForAnalysis) {
                  setSelectedAttemptForAnalysis(historyList[0]);
                }
              }}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'history-analysis'
                  ? 'bg-[#1D4ED8] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Smart Analysis ({historyList.length})</span>
            </button>
          </div>
        </div>

        {/* MODE 1: TCS iON SECTIONAL & FULL-LENGTH CBT ENGINE */}
        {activeTab === 'sectional' && (
          <SectionalTestEngine
            initialSubject="quant"
            initialStage="prelims"
            launchMemoryPaperId={launchMemoryPaperId}
            onMemoryLaunchConsumed={() => setLaunchMemoryPaperId(null)}
            launchFullMockId={launchFullMockId}
            onFullMockLaunchConsumed={() => setLaunchFullMockId(null)}
          />
        )}

        {/* MODE 2: FULL-LENGTH MOCKS & 2025 MEMORY-BASED PAPERS */}
        {activeTab === 'full-mocks' && (
          <div className="space-y-8">
            {/* Official-Pattern Full-Length Mock Catalog */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0c1a30] dark:text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                    <span>Full-Length Mock Tests (80 / 100 / 155 / 200 Qs)</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Real exam-length CBT papers across SBI, IBPS, RRB, RBI, LIC &amp; NICL with multi-section palettes and state cutoff evaluation.
                  </p>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {(['All', 'PSB', 'RRB', 'Regulatory', 'Insurance', 'Mains'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMockCategoryFilter(cat)}
                      className={`px-3 py-1.5 min-h-[34px] rounded-xl border font-semibold cursor-pointer transition-colors ${
                        mockCategoryFilter === cat
                          ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white border-[#0c1a30] dark:border-[#1D4ED8]'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredFullMocks.map((test) => (
                  <div
                    key={test.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-all hover:shadow-md flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${
                            test.stage === 'prelims'
                              ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                              : 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                          }`}
                        >
                          {test.examName} · {test.stage === 'mains' ? 'Mains Full Mock' : 'Prelims Full Mock'}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#1D4ED8] dark:text-blue-400">
                          {test.totalQuestions} Qs · {test.durationMinutes} Mins
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-[#0c1a30] dark:text-white leading-snug">
                        {test.title}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {test.subtitle}
                      </p>

                      {/* Section chips */}
                      <div className="flex flex-wrap gap-1.5">
                        {test.sections.map((sec) => (
                          <span
                            key={sec.name}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 font-medium"
                          >
                            {sec.name}: <strong className="font-mono">{sec.questionCount}</strong>
                          </span>
                        ))}
                      </div>

                      <div className="space-y-1.5 py-3 px-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium">Difficulty Curve:</span>
                          <span className="font-semibold text-slate-800 dark:text-white">
                            {test.difficultyProfile}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="text-slate-500 dark:text-slate-400">Negative Marking:</span>
                          <span className="text-rose-600 dark:text-rose-400 font-medium">
                            -{test.negativeMarking} per wrong answer
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="text-slate-500 dark:text-slate-400">Target Cutoff Hint:</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                            {test.cutoffHint}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveModalTest(test)}
                        className="px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        Exam Blueprint
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLaunchFullMock(test.id)}
                        className="px-4 py-2 min-h-[40px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start {test.totalQuestions}Q Full Mock</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Last Year 2025 Memory-Based Exam Papers */}
            <div className="space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#0c1a30] dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Last Year (2025) Memory-Based Interactive Mocks</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Each mock opens directly in the TCS iON CBT workspace with Q1–Q10 Easy/Moderate and Q11+ Difficult scaling.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {MEMORY_BASED_2025_PAPERS.map((paper) => (
                  <div
                    key={paper.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-400 dark:hover:border-blue-600 transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="px-2.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {paper.examName} · {paper.year}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 font-mono">
                          {paper.stage}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#0c1a30] dark:text-white leading-snug">
                        {paper.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {paper.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLaunchMemoryPaper(paper.id)}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Launch TCS iON Mock</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* MODE 3: ALL-INDIA PER-EXAM STATE CUTOFF ANALYZER */}
        {activeTab === 'cutoffs' && <StateCutoffAnalyzer />}

        {/* MODE 4: SMART TEST ANALYSIS & ATTEMPT HISTORY */}
        {activeTab === 'history-analysis' && (
          <div className="space-y-6">
            {selectedAttemptForAnalysis ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSelectedAttemptForAnalysis(null)}
                    className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                  >
                    &larr; Back to Attempt History List
                  </button>

                  {historyList.length > 1 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">Switch Attempt:</span>
                      <select
                        value={selectedAttemptForAnalysis.id}
                        onChange={(e) => {
                          const found = historyList.find((a) => a.id === e.target.value);
                          if (found) setSelectedAttemptForAnalysis(found);
                        }}
                        className="text-xs px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                      >
                        {historyList.map((a, idx) => (
                          <option key={a.id} value={a.id}>
                            Attempt #{historyList.length - idx}: {a.testTitle} ({a.score} pts)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <SmartMockAnalysisView
                  attempt={selectedAttemptForAnalysis}
                  onRetakeTest={() => setActiveTab('sectional')}
                  onBackToCatalog={() => setSelectedAttemptForAnalysis(null)}
                />
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                      Completed Mock Tests &amp; Cutoff Analysis Archive
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Review state cutoff shortfall reports, step-by-step solutions, and pacing insights for all submitted mocks.
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">
                    {historyList.length} Completed Test{historyList.length === 1 ? '' : 's'}
                  </span>
                </div>

                {historyList.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
                      <BarChart2 className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                        No Mock Tests Completed Yet
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                        Complete a Progressive TCS iON Sectional Drill or a 2025 Memory-Based Mock to unlock your State Cutoff gap verdict and improvement plan.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('full-mocks')}
                      className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Browse 2025 Memory-Based Mocks</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {historyList.map((att, idx) => (
                      <div
                        key={att.id}
                        className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              Attempt #{historyList.length - idx}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 uppercase">
                              {att.stage}
                            </span>
                            <span className="text-xs text-slate-400">
                              {new Date(att.completedAt).toLocaleDateString()} at {new Date(att.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                            {att.testTitle}
                          </h4>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                            <span>Score: <strong className="text-teal-700 dark:text-teal-400 font-mono font-bold">{att.score} / {att.maxScore}</strong></span>
                            <span>Accuracy: <strong className="text-blue-700 dark:text-blue-400 font-mono font-bold">{att.accuracyPercentage}%</strong></span>
                            <span>Correct: <strong className="text-emerald-700 dark:text-emerald-400 font-mono">{att.correctCount}</strong></span>
                            <span>Incorrect: <strong className="text-rose-600 dark:text-rose-400 font-mono">{att.incorrectCount}</strong></span>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedAttemptForAnalysis(att)}
                            className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                            <span>View Cutoff &amp; Analysis</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full Mock Info Modal */}
      {activeModalTest && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0c1a30]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-5">
            <button
              onClick={() => setActiveModalTest(null)}
              type="button"
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                {activeModalTest.examName} · {activeModalTest.stage === 'mains' ? 'Mains' : 'Prelims'} Full-Length Blueprint
              </span>
              <h3 className="text-xl font-bold text-[#0c1a30] dark:text-white">
                {activeModalTest.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {activeModalTest.subtitle}
              </p>
            </div>

            <div className="space-y-3 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              <div className="font-semibold text-slate-800 dark:text-white">Official Pattern Summary:</div>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Total Questions: <strong>{activeModalTest.totalQuestions}</strong> ({activeModalTest.difficultyProfile})</li>
                <li>Total Duration: <strong>{activeModalTest.durationMinutes} Minutes</strong></li>
                <li>Marking Scheme: <strong>+1.00</strong> correct, <strong>-{activeModalTest.negativeMarking}</strong> incorrect penalty.</li>
                {activeModalTest.sections.map((s) => (
                  <li key={s.name}>
                    <strong>{s.name}:</strong> {s.questionCount} Qs
                    {s.durationMinutes ? ` (${s.durationMinutes} mins recommended)` : ''}
                  </li>
                ))}
                <li>Post-Submission: Instant All-India State Cutoff gap verdict.</li>
              </ul>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const mId = activeModalTest.id;
                  setActiveModalTest(null);
                  handleLaunchFullMock(mId);
                }}
                className="w-full sm:flex-1 py-3 px-4 min-h-[42px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all cursor-pointer text-center shadow-xs"
              >
                Start {activeModalTest.totalQuestions}Q Full-Length Mock
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTest(null)}
                className="w-full sm:w-auto py-3 px-4 min-h-[42px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
